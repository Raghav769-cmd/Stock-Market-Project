// models/Watchlist.js
const { pool } = require('../config/database');

class Watchlist {
  // Create watchlist
  static async create(userId, name, description = '') {
    const query = `
      INSERT INTO watchlists (user_id, name, description)
      VALUES (?, ?, ?)
    `;
    const [result] = await pool.execute(query, [userId, name, description]);
    return result.insertId;
  }

  // Get user watchlists
  static async getUserWatchlists(userId) {
    const query = 'SELECT * FROM watchlists WHERE user_id = ? ORDER BY created_at DESC';
    const [rows] = await pool.execute(query, [userId]);
    return rows;
  }

  // Get watchlist by ID
  static async findById(id) {
    const query = 'SELECT * FROM watchlists WHERE id = ? LIMIT 1';
    const [rows] = await pool.execute(query, [id]);
    return rows[0] || null;
  }

  // Update watchlist
  static async update(id, updateData) {
    const fields = [];
    const values = [];

    for (const [key, value] of Object.entries(updateData)) {
      fields.push(`${key} = ?`);
      values.push(value);
    }

    values.push(id);
    const query = `UPDATE watchlists SET ${fields.join(', ')} WHERE id = ?`;
    const [result] = await pool.execute(query, values);
    return result.affectedRows > 0;
  }

  // Delete watchlist
  static async delete(id) {
    const query = 'DELETE FROM watchlists WHERE id = ?';
    const [result] = await pool.execute(query, [id]);
    return result.affectedRows > 0;
  }

  // Add stock to watchlist
  static async addStock(watchlistId, stockId) {
    const query = `
      INSERT INTO watchlist_items (watchlist_id, stock_id)
      VALUES (?, ?)
    `;
    try {
      const [result] = await pool.execute(query, [watchlistId, stockId]);
      return result.insertId;
    } catch (error) {
      // Handle duplicate entry
      if (error.code === 'ER_DUP_ENTRY') {
        return null;
      }
      throw error;
    }
  }

  // Remove stock from watchlist
  static async removeStock(watchlistId, stockId) {
    const query = 'DELETE FROM watchlist_items WHERE watchlist_id = ? AND stock_id = ?';
    const [result] = await pool.execute(query, [watchlistId, stockId]);
    return result.affectedRows > 0;
  }

  // Get watchlist stocks
  static async getStocks(watchlistId) {
    const query = `
      SELECT s.*, sp.close_price, sp.timestamp
      FROM watchlist_items wi
      JOIN stocks s ON wi.stock_id = s.id
      LEFT JOIN stock_prices sp ON s.id = sp.stock_id
      WHERE wi.watchlist_id = ?
      ORDER BY s.symbol ASC
    `;
    const [rows] = await pool.execute(query, [watchlistId]);
    return rows;
  }
}

module.exports = Watchlist;
