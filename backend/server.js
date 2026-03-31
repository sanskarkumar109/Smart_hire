const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const mysql = require('mysql2/promise');
const logger = require('./utils/logger');

// Load environment variables
dotenv.config();

// Import routes
const authRoutes = require('./routes/auth');
const interviewRoutes = require('./routes/interviews');
const analyticsRoutes = require('./routes/analytics');

// Create Express app
const app = express();

// Middleware
app.use(cors());
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ extended: true, limit: '50mb' }));

// Database connection
let db;
async function connectDB() {
    try {
        db = await mysql.createConnection({
            host: process.env.DB_HOST,
            user: process.env.DB_USER,
            password: process.env.DB_PASSWORD,
            database: process.env.DB_NAME,
            port: process.env.DB_PORT
        });
        logger.info('Connected to MySQL database', { citation: 'server.connectDB' });
        await ensureSchema();
    } catch (error) {
        logger.error('Database connection failed', {
            citation: 'server.connectDB',
            meta: { error }
        });
        process.exit(1);
    }
}

async function ensureSchema() {
    try {
        const [columns] = await db.execute('SHOW COLUMNS FROM answers');
        const columnNames = new Set(columns.map((column) => column.Field));

        if (!columnNames.has('transcript_text')) {
            await db.execute('ALTER TABLE answers ADD COLUMN transcript_text TEXT NULL');
        }

        if (!columnNames.has('video_data')) {
            await db.execute('ALTER TABLE answers ADD COLUMN video_data LONGBLOB NULL');
        }

        if (!columnNames.has('video_mime_type')) {
            await db.execute('ALTER TABLE answers ADD COLUMN video_mime_type VARCHAR(100) NULL');
        }
    } catch (error) {
        logger.warn('Schema migration warning', {
            citation: 'server.ensureSchema',
            meta: { error }
        });
    }
}

// Make db available in routes
app.use((req, res, next) => {
    req.db = db;
    next();
});

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/interviews', interviewRoutes);
app.use('/api/analytics', analyticsRoutes);

// Health check
app.get('/api/health', (req, res) => {
    res.json({ status: 'OK', message: 'Smart Hire API is running' });
});

// Error handling middleware
app.use((err, req, res, next) => {
    logger.error('Unhandled application error', {
        citation: 'server.errorMiddleware',
        meta: {
            method: req.method,
            path: req.originalUrl,
            error: err
        }
    });
    res.status(500).json({ error: 'Something went wrong!' });
});

// 404 handler
app.use('*', (req, res) => {
    res.status(404).json({ error: 'Route not found' });
});

// Start server
const PORT = process.env.PORT || 3000;

async function startServer() {
    await connectDB();
    app.listen(PORT, () => {
        logger.info(`Server running on port ${PORT}`, { citation: 'server.startServer' });
    });
}

startServer();

module.exports = app;
