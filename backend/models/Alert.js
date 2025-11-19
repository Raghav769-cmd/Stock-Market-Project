// models/Alert.js
const { pool } = require('../config/database');

class Alert {
  // Create alert
  static async create(alertData) {
    const { user_id, stock_id, alert_type, target_value, percent_change } = alertData;
    const query = `
      INSERT INTO alerts (user_id, stock_id, alert_type, target_value, percent_change)
      VALUES (?, ?, ?, ?, ?)
    `;
    const [result] = await pool.execute(query, [
      user_id,
      stock_id,
      alert_type,
      target_value || null,
      percent_change || null,
    ]);
    return result.insertId;
  }

  // Get user alerts
  static async getUserAlerts(userId) {
    const query = `
      SELECT a.*, s.symbol, s.company_name
      FROM alerts a
      JOIN stocks s ON a.stock_id = s.id
      WHERE a.user_id = ?
      ORDER BY a.created_at DESC
    `;
    const [rows] = await pool.execute(query, [userId]);
    return rows;
  }

  // Get active alerts
  static async getActiveAlerts() {
    const query = `
      SELECT a.*, s.symbol, s.company_name
      FROM alerts a
      JOIN stocks s ON a.stock_id = s.id
      WHERE a.is_active = TRUE AND a.is_triggered = FALSE
    `;
    const [rows] = await pool.execute(query);
    return rows;
  }

  // Get alert by ID
  static async findById(id) {
    const query = `
      SELECT a.*, s.symbol, s.company_name
      FROM alerts a
      JOIN stocks s ON a.stock_id = s.id
      WHERE a.id = ?
    `;
    const [rows] = await pool.execute(query, [id]);
    return rows[0] || null;
  }

  // Update alert
  static async update(id, updateData) {
    const fields = [];
    const values = [];

    for (const [key, value] of Object.entries(updateData)) {
      fields.push(`${key} = ?`);
      values.push(value);
    }

    values.push(id);
    const query = `UPDATE alerts SET ${fields.join(', ')} WHERE id = ?`;
    const [result] = await pool.execute(query, values);
    return result.affectedRows > 0;
  }

  // Delete alert
  static async delete(id) {
    const query = 'DELETE FROM alerts WHERE id = ?';
    const [result] = await pool.execute(query, [id]);
    return result.affectedRows > 0;
  }
}

module.exports = Alert;
