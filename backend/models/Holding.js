// models/Holding.js
const { pool } = require('../config/database');

class Holding {
  // Add or get holding
  static async upsert(portfolioId, stockId, quantity, averageCost) {
    const query = `
      INSERT INTO holdings (portfolio_id, stock_id, quantity, average_cost, total_cost)
      VALUES (?, ?, ?, ?, ?)
      ON DUPLICATE KEY UPDATE
      quantity = quantity + VALUES(quantity),
      average_cost = (
        (average_cost * (quantity - VALUES(quantity)) + VALUES(average_cost) * VALUES(quantity))
        / quantity
      ),
      total_cost = (quantity + VALUES(quantity)) * average_cost
    `;

    const totalCost = quantity * averageCost;
    const [result] = await pool.execute(query, [
      portfolioId,
      stockId,
      quantity,
      averageCost,
      totalCost,
    ]);
    return result.insertId || result.affectedRows;
  }

  // Get portfolio holdings
  static async getByPortfolioId(portfolioId) {
    const query = `
      SELECT h.*, s.symbol, s.company_name
      FROM holdings h
      JOIN stocks s ON h.stock_id = s.id
      WHERE h.portfolio_id = ? AND h.quantity > 0
    `;
    const [rows] = await pool.execute(query, [portfolioId]);
    return rows;
  }

  // Get holding by ID
  static async findById(id) {
    const query = 'SELECT * FROM holdings WHERE id = ?';
    const [rows] = await pool.execute(query, [id]);
    return rows[0] || null;
  }

  // Update holding (for sell/dividend)
  static async update(id, updateData) {
    const fields = [];
    const values = [];

    for (const [key, value] of Object.entries(updateData)) {
      fields.push(`${key} = ?`);
      values.push(value);
    }

    values.push(id);
    const query = `UPDATE holdings SET ${fields.join(', ')} WHERE id = ?`;
    const [result] = await pool.execute(query, values);
    return result.affectedRows > 0;
  }

  // Delete holding (when quantity = 0)
  static async delete(id) {
    const query = 'DELETE FROM holdings WHERE id = ? AND quantity = 0';
    const [result] = await pool.execute(query, [id]);
    return result.affectedRows > 0;
  }

  // Get holding by portfolio and stock
  static async findByPortfolioAndStock(portfolioId, stockId) {
    const query = `
      SELECT * FROM holdings 
      WHERE portfolio_id = ? AND stock_id = ?
    `;
    const [rows] = await pool.execute(query, [portfolioId, stockId]);
    return rows[0] || null;
  }
}

module.exports = Holding;
