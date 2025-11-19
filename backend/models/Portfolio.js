// models/Portfolio.js
const { pool } = require('../config/database');
const { DEFAULT_STARTING_CASH } = require('../config/constants');

class Portfolio {
  // Create portfolio for new user
  static async create(userId) {
    const query = `
      INSERT INTO portfolio (user_id, cash_balance)
      VALUES (?, ?)
    `;
    const [result] = await pool.execute(query, [userId, DEFAULT_STARTING_CASH]);
    return result.insertId;
  }

  // Get portfolio
  static async getByUserId(userId) {
    const query = 'SELECT * FROM portfolio WHERE user_id = ?';
    const [rows] = await pool.execute(query, [userId]);
    return rows[0] || null;
  }

  // Update portfolio totals
  static async updateTotals(portfolioId, updateData) {
    const { total_value, cash_balance, total_gain_loss, total_gain_loss_percent } =
      updateData;
    const query = `
      UPDATE portfolio
      SET total_value = ?, cash_balance = ?, total_gain_loss = ?, total_gain_loss_percent = ?
      WHERE id = ?
    `;
    const [result] = await pool.execute(query, [
      total_value,
      cash_balance,
      total_gain_loss,
      total_gain_loss_percent,
      portfolioId,
    ]);
    return result.affectedRows > 0;
  }
}

module.exports = Portfolio;
