class Interview {
    constructor(db) {
        this.db = db;
    }

    // Create a new interview
    async create(userId, interviewData) {
        const { jobTitle, jobDescription, role, experience, skills, difficulty } = interviewData;
        const [result] = await this.db.execute(
            'INSERT INTO interviews (user_id, job_title, job_description, role, experience, skills, difficulty) VALUES (?, ?, ?, ?, ?, ?, ?)',
            [userId, jobTitle, jobDescription, role, experience, skills, difficulty]
        );
        return result.insertId;
    }

    // Get interviews by user ID
    async getByUserId(userId) {
        const [rows] = await this.db.execute(
            'SELECT * FROM interviews WHERE user_id = ? ORDER BY created_at DESC',
            [userId]
        );
        return rows;
    }

    // Get interview by ID
    async getById(id) {
        const [rows] = await this.db.execute(
            'SELECT * FROM interviews WHERE id = ?',
            [id]
        );
        return rows[0];
    }

    // Get questions for an interview
    async getQuestions(interviewId) {
        const [rows] = await this.db.execute(
            'SELECT * FROM questions WHERE interview_id = ? ORDER BY id',
            [interviewId]
        );
        return rows;
    }

    // Add question to interview
    async addQuestion(interviewId, questionText, type) {
        const [result] = await this.db.execute(
            'INSERT INTO questions (interview_id, question_text, type) VALUES (?, ?, ?)',
            [interviewId, questionText, type]
        );
        return result.insertId;
    }

    // Add answer to question
    async addOrUpdateAnswer(questionId, userAnswer, aiFeedback, score, transcript = null, videoData = null, videoMimeType = null) {
        const [existingRows] = await this.db.execute(
            'SELECT id FROM answers WHERE question_id = ? LIMIT 1',
            [questionId]
        );

        if (existingRows.length > 0) {
            const answerId = existingRows[0].id;
            await this.db.execute(
                `UPDATE answers
                 SET user_answer = ?, ai_feedback = ?, score = ?, transcript_text = ?, video_data = ?, video_mime_type = ?
                 WHERE id = ?`,
                [userAnswer, aiFeedback, score, transcript, videoData, videoMimeType, answerId]
            );
            return answerId;
        }

        const [result] = await this.db.execute(
            `INSERT INTO answers (question_id, user_answer, ai_feedback, score, transcript_text, video_data, video_mime_type)
             VALUES (?, ?, ?, ?, ?, ?, ?)`,
            [questionId, userAnswer, aiFeedback, score, transcript, videoData, videoMimeType]
        );
        return result.insertId;
    }

    async updateAnswerEvaluation(answerId, aiFeedback, score) {
        await this.db.execute(
            'UPDATE answers SET ai_feedback = ?, score = ? WHERE id = ?',
            [aiFeedback, score, answerId]
        );
    }

    // Get answers for interview
    async getAnswers(interviewId) {
        const [rows] = await this.db.execute(
            `SELECT a.*, q.question_text, q.type
             FROM answers a
             JOIN questions q ON a.question_id = q.id
             WHERE q.interview_id = ?
             ORDER BY a.created_at`,
            [interviewId]
        );
        return rows;
    }

    async getAnswerCountByInterview(interviewId) {
        const [rows] = await this.db.execute(
            `SELECT COUNT(*) AS answer_count
             FROM answers a
             JOIN questions q ON a.question_id = q.id
             WHERE q.interview_id = ?`,
            [interviewId]
        );
        return rows[0]?.answer_count || 0;
    }
}

module.exports = Interview;
