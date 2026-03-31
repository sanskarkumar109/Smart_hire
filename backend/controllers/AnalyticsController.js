const Analytics = require('../models/Analytics');
const logger = require('../utils/logger');

class AnalyticsController {
    constructor(db) {
        this.analyticsModel = new Analytics(db);
    }

    // Get user analytics
    async getUserAnalytics(req, res) {
        try {
            const userId = req.user.id;
            const analytics = await this.analyticsModel.getUserAnalytics(userId);
            res.json({ analytics });
        } catch (error) {
            logger.error('Get user analytics error', {
                citation: 'AnalyticsController.getUserAnalytics',
                meta: { error }
            });
            res.status(500).json({ error: 'Internal server error' });
        }
    }

    // Get interview analytics
    async getInterviewAnalytics(req, res) {
        try {
            const { interviewId } = req.params;
            const analytics = await this.analyticsModel.getInterviewAnalytics(interviewId);
            res.json({ analytics });
        } catch (error) {
            logger.error('Get interview analytics error', {
                citation: 'AnalyticsController.getInterviewAnalytics',
                meta: { error }
            });
            res.status(500).json({ error: 'Internal server error' });
        }
    }

    // Get overall analytics (admin only)
    async getOverallAnalytics(req, res) {
        try {
            // In a real app, you'd check if user is admin
            const analytics = await this.analyticsModel.getOverallAnalytics();
            res.json({ analytics });
        } catch (error) {
            logger.error('Get overall analytics error', {
                citation: 'AnalyticsController.getOverallAnalytics',
                meta: { error }
            });
            res.status(500).json({ error: 'Internal server error' });
        }
    }
}

module.exports = AnalyticsController;
