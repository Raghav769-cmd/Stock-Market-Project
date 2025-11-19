// models/Transaction.js
const { pool } = require('../config/database');

class Transaction {
  // Create transaction
  static async create(transactionData) {
    const { portfolio_id, stock_id, transaction_type, quantity, price, total_amount, notes } =
      transactionData;
    const query = `
      INSERT INTO transactions 
      (portfolio_id, stock_id, transaction_type, quantity, price, total_amount, notes, transaction_date)
      VALUES (?, ?, ?, ?, ?, ?, ?, NOW())
    `;
    const [result] = await pool.execute(query, [
      portfolio_id,
      stock_id,
      transaction_type,
      quantity,
      price,
      total_amount,
      notes || null,
    ]);
    return result.insertId;
  }

  // Get portfolio transactions
  static async getByPortfolioId(portfolioId, limit = 100) {
    const query = `
      SELECT t.*, s.symbol, s.company_name
      FROM transactions t
      JOIN stocks s ON t.stock_id = s.id
      WHERE t.portfolio_id = ?
      ORDER BY t.transaction_date DESC
      LIMIT ?
    `;
    const [rows] = await pool.execute(query, [portfolioId, limit]);
    return rows;
  }

  // Get transaction by ID
  static async findById(id) {
    const query = 'SELECT * FROM transactions WHERE id = ?';
    const [rows] = await pool.execute(query, [id]);
    return rows[0] || null;
  }
}

module.exports = Transaction;
