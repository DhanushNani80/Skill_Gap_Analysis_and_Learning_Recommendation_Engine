const express = require('express');
const { saveAssessmentResult } = require('../controllers/resultController');
const { authenticateToken } = require('../middleware/authMiddleware');

const router = express.Router();

router.post('/save-result', authenticateToken, saveAssessmentResult);

module.exports = router;
