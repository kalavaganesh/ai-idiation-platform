const { GoogleGenerativeAI } = require('@google/generative-ai');

class GeminiService {
    constructor() {
        this.genAI = null;
        this.model = null;
        this.initialized = false;
    }

    initialize() {
        if (this.initialized) {
            return;
        }

        if (!process.env.GEMINI_API_KEY) {
            throw new Error('GEMINI_API_KEY is not configured in environment variables');
        }

        this.genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
        this.model = this.genAI.getGenerativeModel({ model: "gemini-1.5-flash" });
        this.initialized = true;
    }

    async generateText(prompt, context = null) {
        try {
            this.initialize(); // Initialize when needed

            const fullPrompt = context
                ? `Context: ${context}\n\nUser Request: ${prompt}`
                : prompt;

            const result = await this.model.generateContent(fullPrompt);
            const response = await result.response;
            return response.text();
        } catch (error) {
            console.error('Gemini API Error:', error);
            throw new Error(`AI Generation failed: ${error.message}`);
        }
    }

    async generateIdea(topic, category = 'general') {
        try {
            const prompt = `Generate a creative and innovative idea for the topic: "${topic}" in the category: "${category}". 
            Please provide:
            1. A clear title for the idea
            2. A detailed description
            3. Key benefits or advantages
            4. Potential challenges and solutions
            5. Implementation steps
            
            Format the response in a structured manner.`;

            return await this.generateText(prompt);
        } catch (error) {
            console.error('Idea generation error:', error);
            throw error;
        }
    }

    async improveSolution(currentSolution, improvementAreas) {
        try {
            const prompt = `Improve the following solution:
            
            Current Solution: ${currentSolution}
            
            Areas to improve: ${improvementAreas}
            
            Please provide:
            1. Enhanced solution with improvements
            2. Explanation of improvements made
            3. Additional benefits
            4. Implementation considerations
            
            Make the response detailed and actionable.`;

            return await this.generateText(prompt);
        } catch (error) {
            console.error('Solution improvement error:', error);
            throw error;
        }
    }

    async analyzeProblem(problemDescription) {
        try {
            const prompt = `Analyze the following problem and provide insights:
            
            Problem: ${problemDescription}
            
            Please provide:
            1. Problem breakdown and key components
            2. Root cause analysis
            3. Multiple solution approaches
            4. Pros and cons of each approach
            5. Recommended solution with reasoning
            
            Be thorough and analytical in your response.`;

            return await this.generateText(prompt);
        } catch (error) {
            console.error('Problem analysis error:', error);
            throw error;
        }
    }

    async chatResponse(message, conversationHistory = []) {
        try {
            let contextPrompt = '';
            if (conversationHistory.length > 0) {
                contextPrompt = 'Previous conversation:\n';
                conversationHistory.forEach((msg, index) => {
                    contextPrompt += `${msg.role}: ${msg.content}\n`;
                });
                contextPrompt += '\n';
            }

            const fullPrompt = `${contextPrompt}User: ${message}
            
            Please provide a helpful and informative response. Be conversational and engaging.`;

            return await this.generateText(fullPrompt);
        } catch (error) {
            console.error('Chat response error:', error);
            throw error;
        }
    }
}

module.exports = new GeminiService();