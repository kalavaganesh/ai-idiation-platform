const geminiService = require('../services/geminiService');

// Simple function to clean markdown and format text properly
const cleanAndFormatText = (text) => {
    if (!text) return '';

    return text
        // Convert escaped newlines to actual newlines
        .replace(/\\n/g, '\n')

        // Remove markdown formatting
        .replace(/\*\*(.*?)\*\*/g, '$1')          // Remove **bold**
        .replace(/\*(.*?)\*/g, '$1')              // Remove *italic*
        .replace(/^#{1,6}\s+/gm, '')              // Remove headers

        // Fix bullet points
        .replace(/^\*\s+/gm, '• ')                // Convert * to •

        // Split into lines and process each line
        .split('\n')
        .map(line => line.trim())                 // Trim whitespace
        .filter(line => line.length > 0)          // Remove empty lines
        .reduce((result, line, index, array) => {
            result.push(line);

            // Add paragraph breaks after certain patterns
            if (index < array.length - 1) {
                const nextLine = array[index + 1];

                // Add break between numbered sections
                if (line.match(/^\d+\./) && nextLine.match(/^\d+\./)) {
                    result.push('');
                }
                // Add break after colons
                else if (line.endsWith(':') && !nextLine.startsWith('•')) {
                    result.push('');
                }
            }

            return result;
        }, [])
        .join('\n')
        .trim();
};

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

        const rawIdea = await geminiService.generateIdea(topic, category);

        // Apply cleaning and formatting
        const cleanedIdea = cleanAndFormatText(rawIdea);

        // Debug log
        console.log('Raw idea length:', rawIdea.length);
        console.log('Cleaned idea length:', cleanedIdea.length);
        console.log('First 100 chars of cleaned:', cleanedIdea.substring(0, 100));

        res.status(200).json({
            success: true,
            data: {
                idea: cleanedIdea,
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

        const rawImprovedSolution = await geminiService.improveSolution(
            solution,
            improvementAreas || 'general improvements'
        );
        const cleanedSolution = cleanAndFormatText(rawImprovedSolution);

        res.status(200).json({
            success: true,
            data: {
                originalSolution: solution,
                improvedSolution: cleanedSolution,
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

        const rawAnalysis = await geminiService.analyzeProblem(problem);
        const cleanedAnalysis = cleanAndFormatText(rawAnalysis);

        res.status(200).json({
            success: true,
            data: {
                problem,
                analysis: cleanedAnalysis,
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

        const rawResponse = await geminiService.chatResponse(message, conversationHistory);
        const cleanedResponse = cleanAndFormatText(rawResponse);

        res.status(200).json({
            success: true,
            data: {
                userMessage: message,
                aiResponse: cleanedResponse,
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

        const rawGeneratedText = await geminiService.generateText(prompt, context);
        const cleanedText = cleanAndFormatText(rawGeneratedText);

        res.status(200).json({
            success: true,
            data: {
                prompt,
                context,
                generatedText: cleanedText,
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