const express = require('express');
const router = express.Router();
const {
    generateIdea,
    improveSolution,
    analyzeProblem,
    chatWithAI,
    generateText
} = require('../controllers/aiController');

// Import auth middleware if you want to protect these routes
// const { protect } = require('../middleware/auth');

// AI Routes
router.post('/generate-idea', generateIdea);
router.post('/improve-solution', improveSolution);
router.post('/analyze-problem', analyzeProblem);
router.post('/chat', chatWithAI);
router.post('/generate-text', generateText);

// Health check for AI service
router.get('/health', (req, res) => {
    res.status(200).json({
        success: true,
        message: 'AI service is running',
        service: 'Gemini AI',
        timestamp: new Date()
    });
});

module.exports = router;