const User = require('../models/User');
const { body, validationResult } = require('express-validator');
const logger = require('../utils/logger');

class AuthController {
    constructor(db) {
        this.userModel = new User(db);
    }

    // Validation rules
    static validateSignup = [
        body('name').trim().isLength({ min: 2 }).withMessage('Name must be at least 2 characters'),
        body('email').isEmail().normalizeEmail().withMessage('Invalid email'),
        body('password').isLength({ min: 6 }).withMessage('Password must be at least 6 characters')
    ];

    static validateLogin = [
        body('email').isEmail().normalizeEmail().withMessage('Invalid email'),
        body('password').exists().withMessage('Password is required')
    ];

    // Signup
    async signup(req, res) {
        try {
            const errors = validationResult(req);
            if (!errors.isEmpty()) {
                return res.status(400).json({ errors: errors.array() });
            }

            const { name, email, password } = req.body;

            // Check if user already exists
            const existingUser = await this.userModel.findByEmail(email);
            if (existingUser) {
                return res.status(409).json({ error: 'User already exists' });
            }

            // Create user
            const userId = await this.userModel.create(name, email, password);
            const user = await this.userModel.findById(userId);
            const token = this.userModel.generateToken(user);

            res.status(201).json({
                message: 'User created successfully',
                user: { id: user.id, name: user.name, email: user.email },
                token
            });
        } catch (error) {
            logger.error('Signup error', {
                citation: 'AuthController.signup',
                meta: { error }
            });
            res.status(500).json({ error: 'Internal server error' });
        }
    }

    // Login
    async login(req, res) {
        try {
            const errors = validationResult(req);
            if (!errors.isEmpty()) {
                return res.status(400).json({ errors: errors.array() });
            }

            const { email, password } = req.body;

            // Find user
            const user = await this.userModel.findByEmail(email);
            if (!user) {
                return res.status(401).json({ error: 'Invalid credentials' });
            }

            // Verify password
            const isValidPassword = await this.userModel.verifyPassword(password, user.password);
            if (!isValidPassword) {
                return res.status(401).json({ error: 'Invalid credentials' });
            }

            // Generate token
            const token = this.userModel.generateToken(user);

            res.json({
                message: 'Login successful',
                user: { id: user.id, name: user.name, email: user.email },
                token
            });
        } catch (error) {
            logger.error('Login error', {
                citation: 'AuthController.login',
                meta: { error }
            });
            res.status(500).json({ error: 'Internal server error' });
        }
    }

    // Get profile
    async getProfile(req, res) {
        try {
            const user = await this.userModel.findById(req.user.id);
            if (!user) {
                return res.status(404).json({ error: 'User not found' });
            }
            res.json({ user });
        } catch (error) {
            logger.error('Get profile error', {
                citation: 'AuthController.getProfile',
                meta: { error }
            });
            res.status(500).json({ error: 'Internal server error' });
        }
    }
}

module.exports = AuthController;
