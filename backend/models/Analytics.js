class Analytics {
    constructor(db) {
        this.db = db;
    }

    // Log user action
    async logAction(userId, action, data = null, interviewId = null) {
        await this.db.execute(
            'INSERT INTO analytics (user_id, interview_id, action, data) VALUES (?, ?, ?, ?)',
            [userId, interviewId, action, JSON.stringify(data)]
        );
    }

    // Get user analytics
    async getUserAnalytics(userId) {
        const [rows] = await this.db.execute(
            `SELECT action, COUNT(*) as count, MAX(created_at) as last_action
             FROM analytics
             WHERE user_id = ?
             GROUP BY action
             ORDER BY last_action DESC`,
            [userId]
        );
        return rows;
    }

    // Get interview analytics
    async getInterviewAnalytics(interviewId) {
        const [rows] = await this.db.execute(
            `SELECT a.action, a.data, a.created_at, u.name as user_name
             FROM analytics a
             JOIN users u ON a.user_id = u.id
             WHERE a.interview_id = ?
             ORDER BY a.created_at DESC`,
            [interviewId]
        );
        return rows;
    }

    // Get overall analytics (for admin)
    async getOverallAnalytics() {
        const [userStats] = await this.db.execute(
            'SELECT COUNT(*) as total_users FROM users'
        );

        const [interviewStats] = await this.db.execute(
            'SELECT COUNT(*) as total_interviews FROM interviews'
        );

        const [questionStats] = await this.db.execute(
            'SELECT COUNT(*) as total_questions FROM questions'
        );

        return {
            totalUsers: userStats[0].total_users,
            totalInterviews: interviewStats[0].total_interviews,
            totalQuestions: questionStats[0].total_questions
        };
    }
}

module.exports = Analytics;