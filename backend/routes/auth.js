const express = require('express');
const AuthController = require('../controllers/AuthController');
const { authenticateToken } = require('../middleware/auth');

const router = express.Router();

// Routes
router.post('/signup', AuthController.validateSignup, (req, res) => {
    const controller = new AuthController(req.db);
    controller.signup(req, res);
});

router.post('/login', AuthController.validateLogin, (req, res) => {
    const controller = new AuthController(req.db);
    controller.login(req, res);
});

router.get('/profile', authenticateToken, (req, res) => {
    const controller = new AuthController(req.db);
    controller.getProfile(req, res);
});

module.exports = router;