// controllers/alertController.js
const Alert = require('../models/Alert');
const Stock = require('../models/Stock');
const logger = require('../utils/logger');
const { HTTP_STATUS } = require('../config/constants');

class AlertController {
  // Get user alerts
  async getUserAlerts(req, res) {
    try {
      const alerts = await Alert.getUserAlerts(req.user.id);
      res.json(alerts);
    } catch (error) {
      logger.error('Get alerts error:', error.message);
      res.status(HTTP_STATUS.INTERNAL_SERVER_ERROR).json({ error: 'Failed to get alerts' });
    }
  }

  // Create alert
  async createAlert(req, res) {
    try {
      const { stock_id, alert_type, target_value, percent_change } = req.body;

      if (!stock_id || !alert_type) {
        return res
          .status(HTTP_STATUS.BAD_REQUEST)
          .json({ error: 'Stock ID and alert type required' });
      }

      const alertId = await Alert.create({
        user_id: req.user.id,
        stock_id,
        alert_type,
        target_value: target_value || null,
        percent_change: percent_change || null,
      });

      res.status(HTTP_STATUS.CREATED).json({
        id: alertId,
        message: 'Alert created successfully',
      });
    } catch (error) {
      logger.error('Create alert error:', error.message);
      res.status(HTTP_STATUS.INTERNAL_SERVER_ERROR).json({ error: 'Failed to create alert' });
    }
  }

  // Update alert
  async updateAlert(req, res) {
    try {
      const { id } = req.params;
      const updateData = req.body;

      const alert = await Alert.findById(id);
      if (!alert || alert.user_id !== req.user.id) {
        return res.status(HTTP_STATUS.FORBIDDEN).json({ error: 'Unauthorized' });
      }

      await Alert.update(id, updateData);

      res.json({ message: 'Alert updated successfully' });
    } catch (error) {
      logger.error('Update alert error:', error.message);
      res.status(HTTP_STATUS.INTERNAL_SERVER_ERROR).json({ error: 'Failed to update alert' });
    }
  }

  // Delete alert
  async deleteAlert(req, res) {
    try {
      const { id } = req.params;

      const alert = await Alert.findById(id);
      if (!alert || alert.user_id !== req.user.id) {
        return res.status(HTTP_STATUS.FORBIDDEN).json({ error: 'Unauthorized' });
      }

      await Alert.delete(id);

      res.json({ message: 'Alert deleted successfully' });
    } catch (error) {
      logger.error('Delete alert error:', error.message);
      res.status(HTTP_STATUS.INTERNAL_SERVER_ERROR).json({ error: 'Failed to delete alert' });
    }
  }
}

module.exports = new AlertController();
