const express = require('express');
const cors = require('cors');
const jwt = require('jsonwebtoken');
const { getQuestionsForSkill, getQuestionBankForSkill } = require('./questions');
const { connectDB, createUser, authenticateUser, saveResult, getUserProfile } = require('./db');

const app = express();
app.use(cors({
  origin: true,
  allowedHeaders: true
}));
app.options(/.*/, cors({
  origin: true,
  allowedHeaders: true
}));
app.use(express.json());

const JWT_SECRET = 'super-secret-ai-key-change-in-prod';

// Middleware to verify JWT
function authenticateToken(req, res, next) {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];
  if (!token) return res.sendStatus(401);

  jwt.verify(token, JWT_SECRET, (err, user) => {
    if (err) return res.sendStatus(403);
    req.user = user;
    next();
  });
}

// Authentication Routes
app.post('/api/register', async (req, res) => {
  try {
    const { username, password } = req.body;
    const user = await createUser(username, password);
    const token = jwt.sign({ id: user.id, username: user.username }, JWT_SECRET);
    res.json({ token, username: user.username });
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

app.post('/api/login', async (req, res) => {
  try {
    const { username, password } = req.body;
    const user = await authenticateUser(username, password);
    const token = jwt.sign({ id: user.id, username: user.username }, JWT_SECRET);
    res.json({ token, username: user.username });
  } catch (error) {
    res.status(401).json({ error: error.message });
  }
});

// Profile Route
app.get('/api/profile', authenticateToken, async (req, res) => {
  try {
    const profile = await getUserProfile(req.user.id);
    res.json(profile);
  } catch (error) {
    res.status(404).json({ error: error.message });
  }
});

// Save Result Route
app.post('/api/save-result', authenticateToken, async (req, res) => {
  try {
    const resultData = req.body;
    await saveResult(req.user.id, resultData);
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: 'Failed to save result' });
  }
});


// Determine frontend vs backend skills (simple heuristic)
const frontendSkills = ['html', 'css', 'javascript', 'react', 'vue', 'angular', 'svelte'];
const backendSkills = ['nodejs', 'express', 'mongodb', 'api', 'python', 'django', 'java', 'spring', 'sql'];

app.post('/api/start-assessment', (req, res) => {
  const { techStack } = req.body; // e.g. "html, css, react, nodejs"
  
  if (!techStack) {
    return res.status(400).json({ error: 'Tech stack is required' });
  }

  const skills = techStack.split(',').map(s => s.trim().toLowerCase()).filter(s => s);
  
  const assessment = {};
  const questionBank = {};
  skills.forEach(skill => {
    assessment[skill] = getQuestionsForSkill(skill);
    questionBank[skill] = getQuestionBankForSkill(skill);
  });

  res.json({ skills, assessment, questionBank });
});

// Evaluate user answers and run Prolog logic
app.post('/api/analyze', (req, res) => {
  const { answers, assessmentData } = req.body; 
  
  if (!answers || !assessmentData) {
    return res.status(400).json({ error: 'Answers and assessment data are required' });
  }

  const scores = {};
  const wrongAnswers = [];
  const breakdown = {};
  const conceptGaps = [];
  const predictions = {};

  // Grade answers
  Object.keys(assessmentData).forEach(skill => {
    let score = 0;
    let incorrectCount = 0;
    let unansweredCount = 0;
    const questions = assessmentData[skill] || [];
    const userSkillAnswers = answers[skill] || {};
    
    // Map to track how many times a concept was missed
    const missedConceptsMap = {};
    
    questions.forEach(q => {
      const userAnswer = userSkillAnswers[q.id];
      if (!userAnswer) {
        unansweredCount += 1;
        missedConceptsMap[q.concept] = (missedConceptsMap[q.concept] || 0) + 1;

        // Treat skipped/unanswered questions as review items too,
        // so the frontend can show explanation for them.
        wrongAnswers.push({
          skill,
          concept: q.concept || 'General Knowledge',
          question: q.text,
          userAnswer: 'Not answered',
          correctAnswer: q.correct,
          explanation: q.explanation
        });
      } else if (userAnswer === q.correct) {
        score += 1;
      } else {
        incorrectCount += 1;
        missedConceptsMap[q.concept] = (missedConceptsMap[q.concept] || 0) + 1;
        
        wrongAnswers.push({
          skill,
          concept: q.concept || 'General Knowledge',
          question: q.text,
          userAnswer: userSkillAnswers[q.id] || 'Not answered',
          correctAnswer: q.correct,
          explanation: q.explanation
        });
      }
    });
    scores[skill] = score;
    breakdown[skill] = { correct: score, incorrect: incorrectCount, unanswered: unansweredCount };
    predictions[skill] = Math.min(15, score + Object.values(missedConceptsMap).reduce((acc, c) => acc + c, 0));

    // Compile concept gaps for this skill
    Object.keys(missedConceptsMap).forEach(concept => {
      const missedCount = missedConceptsMap[concept];
      conceptGaps.push({
        skill,
        concept,
        potentialImprovement: missedCount,
        potentialScore: Math.min(15, score + missedCount)
      });
    });
  });

  // Prepare data for Prolog
  // Format we will send to our wrapper: JSON string of scores
  const inputData = Buffer.from(JSON.stringify({
    scores,
    frontend_skills_pool: frontendSkills,
    backend_skills_pool: backendSkills
  })).toString('base64');

  const frontendScore = Object.entries(scores)
    .filter(([skill]) => frontendSkills.includes(skill))
    .reduce((acc, [, score]) => acc + score, 0);
  const backendScore = Object.entries(scores)
    .filter(([skill]) => backendSkills.includes(skill))
    .reduce((acc, [, score]) => acc + score, 0);

  const readiness = {
    frontend: frontendScore >= 12,
    backend: backendScore >= 12,
    full_stack: frontendScore >= 12 && backendScore >= 12
  };

  // Temporarily skip Prolog and return results directly
  res.json({
    skills: Object.keys(assessmentData),
    scores,
    wrongAnswers,
    conceptGaps,
    readiness: 0.5, // dummy value
    skillGaps: [],
    recommendations: [],
    predictions,
    breakdown
  });
});

const PORT = process.env.PORT || 5000;

connectDB()
  .then(() => {
    app.listen(PORT, () => {
      console.log(`Backend server running on port ${PORT}`);
    });
  })
  .catch((error) => {
    console.error('Failed to connect to MongoDB:', error.message);
    process.exit(1);
  });
