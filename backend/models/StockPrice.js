// models/StockPrice.js
const { pool } = require('../config/database');

class StockPrice {
  // Add price record
  static async create(priceData) {
    const { stock_id, open_price, high_price, low_price, close_price, volume } =
      priceData;
    const query = `
      INSERT INTO stock_prices 
      (stock_id, open_price, high_price, low_price, close_price, volume, timestamp)
      VALUES (?, ?, ?, ?, ?, ?, NOW())
    `;
    const [result] = await pool.execute(query, [
      stock_id,
      open_price,
      high_price,
      low_price,
      close_price,
      volume,
    ]);
    return result.insertId;
  }

  // Get latest price
  static async getLatest(stock_id) {
    const query = `
      SELECT * FROM stock_prices 
      WHERE stock_id = ?
      ORDER BY timestamp DESC
      LIMIT 1
    `;
    const [rows] = await pool.execute(query, [stock_id]);
    return rows[0] || null;
  }

  // Get price history
  static async getHistory(stock_id, limit = 100) {
    const query = `
      SELECT * FROM stock_prices
      WHERE stock_id = ?
      ORDER BY timestamp DESC
      LIMIT ?
    `;
    const [rows] = await pool.execute(query, [stock_id, limit]);
    return rows.reverse(); // Return in ascending order
  }

  // Clear old prices (keep last 1000)
  static async cleanup(stock_id) {
    const query = `
      DELETE FROM stock_prices
      WHERE stock_id = ? AND id NOT IN (
        SELECT id FROM (
          SELECT id FROM stock_prices 
          WHERE stock_id = ?
          ORDER BY timestamp DESC
          LIMIT 1000
        ) AS keep
      )
    `;
    const [result] = await pool.execute(query, [stock_id, stock_id]);
    return result.affectedRows;
  }
}

module.exports = StockPrice;
