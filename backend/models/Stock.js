// models/Stock.js
const { pool } = require('../config/database');

class Stock {
  // Create or update stock
  static async upsert(stockData) {
    const { symbol, company_name, sector } = stockData;
    const query = `
      INSERT INTO stocks (symbol, company_name, sector, last_updated)
      VALUES (?, ?, ?, NOW())
      ON DUPLICATE KEY UPDATE
      company_name = VALUES(company_name),
      sector = VALUES(sector),
      last_updated = NOW()
    `;
    const [result] = await pool.execute(query, [symbol, company_name, sector]);
    return result.insertId || result.affectedRows;
  }

  // Find stock by symbol
  static async findBySymbol(symbol) {
    const query = 'SELECT * FROM stocks WHERE symbol = ? LIMIT 1';
    const [rows] = await pool.execute(query, [symbol.toUpperCase()]);
    return rows[0] || null;
  }

  // Find stock by ID
  static async findById(id) {
    const query = 'SELECT * FROM stocks WHERE id = ? LIMIT 1';
    const [rows] = await pool.execute(query, [id]);
    return rows[0] || null;
  }

  // Search stocks
  static async search(query) {
    const searchQuery = `
      SELECT * FROM stocks 
      WHERE symbol LIKE ? OR company_name LIKE ?
      LIMIT 20
    `;
    const [rows] = await pool.execute(searchQuery, [
      `%${query}%`,
      `%${query}%`,
    ]);
    return rows;
  }

  // Get all stocks (paginated)
  static async getAll(limit = 50, offset = 0) {
    const query = 'SELECT * FROM stocks LIMIT ? OFFSET ?';
    const [rows] = await pool.execute(query, [limit, offset]);
    return rows;
  }
}

module.exports = Stock;
