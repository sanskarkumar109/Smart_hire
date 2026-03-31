const express = require('express');
const AnalyticsController = require('../controllers/AnalyticsController');
const { authenticateToken } = require('../middleware/auth');

const router = express.Router();

// Initialize controller with db connection
let analyticsController;
router.use((req, res, next) => {
    if (!analyticsController) {
        analyticsController = new AnalyticsController(req.db);
    }
    next();
});

// Routes
router.get('/user', authenticateToken, (req, res) => analyticsController.getUserAnalytics(req, res));
router.get('/interview/:interviewId', authenticateToken, (req, res) => analyticsController.getInterviewAnalytics(req, res));
router.get('/overall', authenticateToken, (req, res) => analyticsController.getOverallAnalytics(req, res));

module.exports = router;