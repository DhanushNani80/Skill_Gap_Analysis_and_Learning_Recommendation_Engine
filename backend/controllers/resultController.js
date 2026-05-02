const { saveResult } = require('../db');

async function saveAssessmentResult(req, res) {
  try {
    const resultData = req.body;
    await saveResult(req.user.id, resultData);
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: 'Failed to save result' });
  }
}

module.exports = {
  saveAssessmentResult
};
