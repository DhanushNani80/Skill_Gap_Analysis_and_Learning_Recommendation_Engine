const { getQuestionsForSkill, getQuestionBankForSkill } = require('../questions');

const frontendSkills = ['html', 'css', 'javascript', 'react', 'vue', 'angular', 'svelte'];
const backendSkills = ['nodejs', 'express', 'mongodb', 'api', 'python', 'django', 'java', 'spring', 'sql'];

function buildAssessment(techStack) {
  const skills = techStack
    .split(',')
    .map((skill) => skill.trim().toLowerCase())
    .filter(Boolean);

  const assessment = {};
  const questionBank = {};

  skills.forEach((skill) => {
    assessment[skill] = getQuestionsForSkill(skill);
    questionBank[skill] = getQuestionBankForSkill(skill);
  });

  return {
    skills,
    assessment,
    questionBank
  };
}

function analyzeAssessment(answers, assessmentData) {
  const scores = {};
  const wrongAnswers = [];
  const breakdown = {};
  const conceptGaps = [];
  const predictions = {};

  Object.keys(assessmentData).forEach((skill) => {
    let score = 0;
    let incorrectCount = 0;
    let unansweredCount = 0;
    const questions = assessmentData[skill] || [];
    const userSkillAnswers = answers[skill] || {};
    const missedConceptsMap = {};

    questions.forEach((question) => {
      const userAnswer = userSkillAnswers[question.id];

      if (!userAnswer) {
        unansweredCount += 1;
        missedConceptsMap[question.concept] = (missedConceptsMap[question.concept] || 0) + 1;
        wrongAnswers.push({
          skill,
          concept: question.concept || 'General Knowledge',
          question: question.text,
          userAnswer: 'Not answered',
          correctAnswer: question.correct,
          explanation: question.explanation
        });
      } else if (userAnswer === question.correct) {
        score += 1;
      } else {
        incorrectCount += 1;
        missedConceptsMap[question.concept] = (missedConceptsMap[question.concept] || 0) + 1;
        wrongAnswers.push({
          skill,
          concept: question.concept || 'General Knowledge',
          question: question.text,
          userAnswer: userSkillAnswers[question.id] || 'Not answered',
          correctAnswer: question.correct,
          explanation: question.explanation
        });
      }
    });

    scores[skill] = score;
    breakdown[skill] = { correct: score, incorrect: incorrectCount, unanswered: unansweredCount };
    predictions[skill] = Math.min(15, score + Object.values(missedConceptsMap).reduce((acc, count) => acc + count, 0));

    Object.keys(missedConceptsMap).forEach((concept) => {
      const missedCount = missedConceptsMap[concept];
      conceptGaps.push({
        skill,
        concept,
        potentialImprovement: missedCount,
        potentialScore: Math.min(15, score + missedCount)
      });
    });
  });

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

  return {
    scores,
    wrongAnswers,
    conceptGaps,
    readiness,
    predictions,
    breakdown
  };
}

module.exports = {
  buildAssessment,
  analyzeAssessment
};
