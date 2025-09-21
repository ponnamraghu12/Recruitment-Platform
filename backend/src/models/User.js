 // Backend - src/models/User.js
const db = require('../config/database');
const bcrypt = require('bcryptjs');

class User {
  constructor(data) {
    this.id = data.id;
    this.email = data.email;
    this.password = data.password;
    this.role = data.role;
    this.is_active = data.is_active;
    this.created_at = data.created_at;
    this.updated_at = data.updated_at;
  }

  static async create(userData) {
    const { email, password, role } = userData;
    const hashedPassword = await bcrypt.hash(password, 12);
    
    const query = `
      INSERT INTO users (email, password, role, is_active, created_at, updated_at)
      VALUES (?, ?, ?, 1, NOW(), NOW())
    `;
    
    const [result] = await db.execute(query, [email, hashedPassword, role]);
    return result.insertId;
  }

  static async findByEmail(email) {
    const query = 'SELECT * FROM users WHERE email = ? AND is_active = 1';
    const [rows] = await db.execute(query, [email]);
    return rows.length > 0 ? new User(rows[0]) : null;
  }

  static async findById(id) {
    const query = 'SELECT * FROM users WHERE id = ? AND is_active = 1';
    const [rows] = await db.execute(query, [id]);
    return rows.length > 0 ? new User(rows[0]) : null;
  }

  static async verifyPassword(plainPassword, hashedPassword) {
    return await bcrypt.compare(plainPassword, hashedPassword);
  }

  static async updatePassword(userId, newPassword) {
    const hashedPassword = await bcrypt.hash(newPassword, 12);
    const query = 'UPDATE users SET password = ?, updated_at = NOW() WHERE id = ?';
    await db.execute(query, [hashedPassword, userId]);
  }

  static async deactivate(userId) {
    const query = 'UPDATE users SET is_active = 0, updated_at = NOW() WHERE id = ?';
    await db.execute(query, [userId]);
  }
}

module.exports = User;
