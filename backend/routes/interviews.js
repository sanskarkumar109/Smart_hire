const express = require('express');
const InterviewController = require('../controllers/InterviewController');
const { authenticateToken } = require('../middleware/auth');

const router = express.Router();

// Initialize controller with db connection
let interviewController;
router.use((req, res, next) => {
    if (!interviewController) {
        interviewController = new InterviewController(req.db);
    }
    next();
});

// Routes
router.post('/', authenticateToken, InterviewController.validateInterviewData, (req, res) => {
    const controller = new InterviewController(req.db);
    controller.createInterview(req, res);
});

router.get('/', authenticateToken, (req, res) => {
    const controller = new InterviewController(req.db);
    controller.getUserInterviews(req, res);
});

router.get('/:id', authenticateToken, (req, res) => {
    const controller = new InterviewController(req.db);
    controller.getInterview(req, res);
});

router.post('/answer', authenticateToken, (req, res) => {
    const controller = new InterviewController(req.db);
    controller.submitAnswer(req, res);
});

router.post('/:id/finalize', authenticateToken, (req, res) => {
    const controller = new InterviewController(req.db);
    controller.finalizeInterview(req, res);
});

module.exports = router;
