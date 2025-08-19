const geminiService = require('../services/geminiService');

// Generate AI-powered idea
const generateIdea = async (req, res) => {
    try {
        const { topic, category } = req.body;

        if (!topic) {
            return res.status(400).json({
                success: false,
                message: 'Topic is required'
            });
        }

        const idea = await geminiService.generateIdea(topic, category);

        res.status(200).json({
            success: true,
            data: {
                idea,
                topic,
                category: category || 'general',
                generatedAt: new Date()
            }
        });
    } catch (error) {
        console.error('Generate idea error:', error);
        res.status(500).json({
            success: false,
            message: error.message || 'Failed to generate idea'
        });
    }
};

// Improve existing solution
const improveSolution = async (req, res) => {
    try {
        const { solution, improvementAreas } = req.body;

        if (!solution) {
            return res.status(400).json({
                success: false,
                message: 'Current solution is required'
            });
        }

        const improvedSolution = await geminiService.improveSolution(
            solution,
            improvementAreas || 'general improvements'
        );

        res.status(200).json({
            success: true,
            data: {
                originalSolution: solution,
                improvedSolution,
                improvementAreas: improvementAreas || 'general improvements',
                improvedAt: new Date()
            }
        });
    } catch (error) {
        console.error('Improve solution error:', error);
        res.status(500).json({
            success: false,
            message: error.message || 'Failed to improve solution'
        });
    }
};

// Analyze problem
const analyzeProblem = async (req, res) => {
    try {
        const { problem } = req.body;

        if (!problem) {
            return res.status(400).json({
                success: false,
                message: 'Problem description is required'
            });
        }

        const analysis = await geminiService.analyzeProblem(problem);

        res.status(200).json({
            success: true,
            data: {
                problem,
                analysis,
                analyzedAt: new Date()
            }
        });
    } catch (error) {
        console.error('Analyze problem error:', error);
        res.status(500).json({
            success: false,
            message: error.message || 'Failed to analyze problem'
        });
    }
};

// Chat with AI
const chatWithAI = async (req, res) => {
    try {
        const { message, conversationHistory } = req.body;

        if (!message) {
            return res.status(400).json({
                success: false,
                message: 'Message is required'
            });
        }

        const response = await geminiService.chatResponse(message, conversationHistory);

        res.status(200).json({
            success: true,
            data: {
                userMessage: message,
                aiResponse: response,
                timestamp: new Date()
            }
        });
    } catch (error) {
        console.error('Chat with AI error:', error);
        res.status(500).json({
            success: false,
            message: error.message || 'Failed to get AI response'
        });
    }
};

// Generate text with custom prompt
const generateText = async (req, res) => {
    try {
        const { prompt, context } = req.body;

        if (!prompt) {
            return res.status(400).json({
                success: false,
                message: 'Prompt is required'
            });
        }

        const generatedText = await geminiService.generateText(prompt, context);

        res.status(200).json({
            success: true,
            data: {
                prompt,
                context,
                generatedText,
                generatedAt: new Date()
            }
        });
    } catch (error) {
        console.error('Generate text error:', error);
        res.status(500).json({
            success: false,
            message: error.message || 'Failed to generate text'
        });
    }
};

module.exports = {
    generateIdea,
    improveSolution,
    analyzeProblem,
    chatWithAI,
    generateText
};