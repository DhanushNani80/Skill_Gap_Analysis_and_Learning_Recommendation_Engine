const express = require('express');
const { startAssessment, analyzeAssessmentResult } = require('../controllers/assessmentController');

const router = express.Router();

router.post('/start-assessment', startAssessment);
router.post('/analyze', analyzeAssessmentResult);

module.exports = router;
