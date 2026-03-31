const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

class User {
    constructor(db) {
        this.db = db;
    }

    // Create a new user
    async create(name, email, password) {
        const hashedPassword = await bcrypt.hash(password, 10);
        const [result] = await this.db.execute(
            'INSERT INTO users (name, email, password) VALUES (?, ?, ?)',
            [name, email, hashedPassword]
        );
        return result.insertId;
    }

    // Find user by email
    async findByEmail(email) {
        const [rows] = await this.db.execute(
            'SELECT * FROM users WHERE email = ?',
            [email]
        );
        return rows[0];
    }

    // Find user by ID
    async findById(id) {
        const [rows] = await this.db.execute(
            'SELECT id, name, email, created_at FROM users WHERE id = ?',
            [id]
        );
        return rows[0];
    }

    // Verify password
    async verifyPassword(password, hashedPassword) {
        return await bcrypt.compare(password, hashedPassword);
    }

    // Generate JWT token
    generateToken(user) {
        return jwt.sign(
            { id: user.id, email: user.email },
            process.env.JWT_SECRET,
            { expiresIn: '24h' }
        );
    }
}

module.exports = User;