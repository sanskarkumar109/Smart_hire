const Interview = require('../models/Interview');
const Analytics = require('../models/Analytics');
const OpenAI = require('openai');
const { body, validationResult } = require('express-validator');
const logger = require('../utils/logger');

class InterviewController {
    constructor(db) {
        this.interviewModel = new Interview(db);
        this.analyticsModel = new Analytics(db);
        this.openai = new OpenAI({
            apiKey: process.env.GROQ_API_KEY,
            baseURL: process.env.GROQ_BASE_URL
        });
    }

    // Validation rules
    static validateInterviewData = [
        body('jobTitle').trim().isLength({ min: 1 }).withMessage('Job title is required'),
        body('jobDescription').optional().trim(),
        body('role').optional().trim(),
        body('experience').optional().trim(),
        body('skills').optional(),
        body('difficulty').optional().isIn(['Easy', 'Medium', 'Hard']).withMessage('Invalid difficulty level')
    ];

    // Create interview
    async createInterview(req, res) {
        try {
            const errors = validationResult(req);
            if (!errors.isEmpty()) {
                return res.status(400).json({ errors: errors.array() });
            }

            const interviewData = req.body;
            const userId = req.user.id;

            // Create interview
            const interviewId = await this.interviewModel.create(userId, interviewData);

            // Generate questions using AI
            const questions = await this.generateQuestions(interviewData);

            // Add questions to database
            for (const question of questions) {
                await this.interviewModel.addQuestion(interviewId, question.text, question.type);
            }

            // Log analytics
            await this.analyticsModel.logAction(userId, 'interview_created', interviewData, interviewId);

            res.status(201).json({
                message: 'Interview created successfully',
                interviewId,
                questions
            });
        } catch (error) {
            logger.error('Create interview error', {
                citation: 'InterviewController.createInterview',
                meta: { error }
            });
            res.status(500).json({ error: 'Internal server error' });
        }
    }

    // Get user interviews
    async getUserInterviews(req, res) {
        try {
            const userId = req.user.id;
            const interviews = await this.interviewModel.getByUserId(userId);
            res.json({ interviews });
        } catch (error) {
            logger.error('Get interviews error', {
                citation: 'InterviewController.getUserInterviews',
                meta: { error }
            });
            res.status(500).json({ error: 'Internal server error' });
        }
    }

    // Get interview details
    async getInterview(req, res) {
        try {
            const { id } = req.params;
            const userId = req.user.id;

            const interview = await this.interviewModel.getById(id);
            if (!interview || interview.user_id !== userId) {
                return res.status(404).json({ error: 'Interview not found' });
            }

            const questions = await this.interviewModel.getQuestions(id);
            const answers = await this.interviewModel.getAnswers(id);

            res.json({ interview, questions, answers });
        } catch (error) {
            logger.error('Get interview error', {
                citation: 'InterviewController.getInterview',
                meta: { error }
            });
            res.status(500).json({ error: 'Internal server error' });
        }
    }

    // Submit answer
    async submitAnswer(req, res) {
        try {
            const {
                questionId,
                answer,
                transcript,
                videoBase64,
                videoMimeType,
                deferEvaluation = true
            } = req.body;
            const userId = req.user.id;

            // Get question details
            const [questionRows] = await req.db.execute(
                'SELECT q.*, i.* FROM questions q JOIN interviews i ON q.interview_id = i.id WHERE q.id = ?',
                [questionId]
            );
            const question = questionRows[0];

            if (!question || question.user_id !== userId) {
                return res.status(404).json({ error: 'Question not found' });
            }

            let evaluation = null;
            if (!deferEvaluation) {
                evaluation = await this.evaluateAnswer(question.question_text, answer, question, question.type);
            }

            const safeMimeType = typeof videoMimeType === 'string' ? videoMimeType : null;
            let videoBuffer = null;
            if (typeof videoBase64 === 'string' && videoBase64.length > 0) {
                videoBuffer = Buffer.from(videoBase64, 'base64');
            }

            // Save answer
            await this.interviewModel.addOrUpdateAnswer(
                questionId,
                answer,
                evaluation?.feedback || null,
                evaluation?.score || null,
                transcript || null,
                videoBuffer,
                safeMimeType
            );

            // Log analytics
            await this.analyticsModel.logAction(
                userId,
                'answer_submitted',
                { questionId, deferred: deferEvaluation, score: evaluation?.score || null },
                question.interview_id
            );

            const answerCount = await this.interviewModel.getAnswerCountByInterview(question.interview_id);

            res.json({
                message: 'Answer submitted successfully',
                evaluation,
                answerCount
            });
        } catch (error) {
            logger.error('Submit answer error', {
                citation: 'InterviewController.submitAnswer',
                meta: { error }
            });
            res.status(500).json({ error: 'Internal server error' });
        }
    }

    async finalizeInterview(req, res) {
        try {
            const { id } = req.params;
            const userId = req.user.id;

            const interview = await this.interviewModel.getById(id);
            if (!interview || interview.user_id !== userId) {
                return res.status(404).json({ error: 'Interview not found' });
            }

            const questions = await this.interviewModel.getQuestions(id);
            const answers = await this.interviewModel.getAnswers(id);

            if (answers.length === 0) {
                return res.status(400).json({ error: 'No answers found to evaluate' });
            }

            for (const answer of answers) {
                if (answer.score !== null && answer.ai_feedback) {
                    continue;
                }

                const evaluation = await this.evaluateAnswer(
                    answer.question_text,
                    answer.user_answer || answer.transcript_text || '',
                    interview,
                    answer.type
                );
                await this.interviewModel.updateAnswerEvaluation(answer.id, evaluation.feedback, evaluation.score);
            }

            await this.analyticsModel.logAction(
                userId,
                'interview_finalized',
                { interviewId: id, answersEvaluated: answers.length, questionCount: questions.length },
                id
            );

            res.json({ message: 'Interview evaluated successfully' });
        } catch (error) {
            logger.error('Finalize interview error', {
                citation: 'InterviewController.finalizeInterview',
                meta: { error }
            });
            res.status(500).json({ error: 'Internal server error' });
        }
    }

    // Generate questions using Groq API
    async generateQuestions(interviewData) {
        const prompt = `Generate 10 interview questions for the following job:

Job Title: ${interviewData.jobTitle}
Job Description: ${interviewData.jobDescription || 'Not provided'}
Role: ${interviewData.role || 'Not specified'}
Experience Required: ${interviewData.experience || 'Not specified'}
Skills: ${interviewData.skills || 'Not specified'}
Difficulty: ${interviewData.difficulty || 'Medium'}

Please generate:
- 4 Technical questions
- 3 Behavioral questions  
- 3 Scenario-based questions

Format the response as a JSON array of objects with "text" and "type" fields.
Example: [{"text": "Question here", "type": "Technical"}]`;

        try {
            const response = await this.openai.chat.completions.create({
                model: 'mixtral-8x7b-32768',
                messages: [{ role: 'user', content: prompt }],
                temperature: 0.7,
                max_tokens: 2000
            });

            const content = response.choices[0].message.content;
            const parsed = this.extractJsonArray(content);
            const normalized = this.normalizeQuestions(parsed);
            if (normalized.length === 10) {
                return normalized;
            }

            const fallback = this.getFallbackQuestions();
            return [...normalized, ...fallback].slice(0, 10);
        } catch (error) {
            logger.error('AI question generation error', {
                citation: 'InterviewController.generateQuestions',
                meta: { error }
            });
            return this.getFallbackQuestions();
        }
    }

    // Evaluate answer using Groq API
    async evaluateAnswer(question, answer, interviewData, questionType = 'Technical') {
        const prompt = `Evaluate the following interview answer:

Question: ${question}
Question Type: ${questionType}
Answer: ${answer}

Job Context:
- Title: ${interviewData.job_title}
- Description: ${interviewData.job_description}
- Required Experience: ${interviewData.experience}
- Skills: ${interviewData.skills}

Please provide:
1. A score from 0-10 (where 10 is excellent)
2. Detailed feedback on the answer
3. Suggestions for improvement

Format as JSON: {"score": 8.5, "feedback": "Detailed feedback here", "suggestions": "Suggestions here"}`;

        try {
            const response = await this.openai.chat.completions.create({
                model: 'mixtral-8x7b-32768',
                messages: [{ role: 'user', content: prompt }],
                temperature: 0.3,
                max_tokens: 1000
            });

            const content = response.choices[0].message.content;
            return JSON.parse(content);
        } catch (error) {
            logger.error('AI answer evaluation error', {
                citation: 'InterviewController.evaluateAnswer',
                meta: { error }
            });
            return {
                score: 5.0,
                feedback: 'Your answer provides a basic response. Consider providing more specific examples and details.',
                suggestions: 'Try to include concrete examples from your experience and explain your thought process.'
            };
        }
    }

    extractJsonArray(content) {
        const trimmed = content.trim();
        try {
            return JSON.parse(trimmed);
        } catch (_) {
            const start = trimmed.indexOf('[');
            const end = trimmed.lastIndexOf(']');
            if (start !== -1 && end !== -1 && end > start) {
                const jsonPart = trimmed.slice(start, end + 1);
                return JSON.parse(jsonPart);
            }
            return [];
        }
    }

    normalizeType(type = '') {
        const value = String(type).toLowerCase();
        if (value.includes('tech')) return 'Technical';
        if (value.includes('behav')) return 'Behavioral';
        if (value.includes('scenario')) return 'Scenario';
        return 'Technical';
    }

    normalizeQuestions(rawQuestions) {
        if (!Array.isArray(rawQuestions)) {
            return [];
        }

        return rawQuestions
            .map((item) => ({
                text: item?.text || item?.question || item?.question_text || '',
                type: this.normalizeType(item?.type)
            }))
            .filter((item) => item.text && item.text.trim().length > 0);
    }

    getFallbackQuestions() {
        return [
            { text: 'Can you tell me about yourself?', type: 'Behavioral' },
            { text: 'What are your strengths and weaknesses?', type: 'Behavioral' },
            { text: 'Why are you interested in this position?', type: 'Behavioral' },
            { text: 'Describe a challenging project you worked on.', type: 'Scenario' },
            { text: 'How do you handle tight deadlines?', type: 'Scenario' },
            { text: 'Tell me about a time you failed and what you learned.', type: 'Scenario' },
            { text: 'What programming languages are you proficient in?', type: 'Technical' },
            { text: 'Explain your experience with databases.', type: 'Technical' },
            { text: 'How do you approach debugging?', type: 'Technical' },
            { text: 'What is your experience with version control?', type: 'Technical' }
        ];
    }
}

module.exports = InterviewController;
