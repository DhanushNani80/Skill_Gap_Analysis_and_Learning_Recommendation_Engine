const { buildAssessment, analyzeAssessment } = require('../services/assessmentService');

function startAssessment(req, res) {
  const { techStack } = req.body;

  if (!techStack) {
    return res.status(400).json({ error: 'Tech stack is required' });
  }

  const result = buildAssessment(techStack);
  return res.json(result);
}

function analyzeAssessmentResult(req, res) {
  const { answers, assessmentData } = req.body;

  if (!answers || !assessmentData) {
    return res.status(400).json({ error: 'Answers and assessment data are required' });
  }

  const analysis = analyzeAssessment(answers, assessmentData);

  return res.json({
    skills: Object.keys(assessmentData),
    scores: analysis.scores,
    wrongAnswers: analysis.wrongAnswers,
    conceptGaps: analysis.conceptGaps,
    readiness: 0.5,
    skillGaps: [],
    recommendations: [],
    predictions: analysis.predictions,
    breakdown: analysis.breakdown
  });
}

module.exports = {
  startAssessment,
  analyzeAssessmentResult
};
