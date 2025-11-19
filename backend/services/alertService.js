// services/alertService.js
const Alert = require('../models/Alert');
const StockPrice = require('../models/StockPrice');
const logger = require('../utils/logger');
const { ALERT_TYPES } = require('../config/constants');

class AlertService {
  // Check if alert should be triggered
  async checkAlertCondition(alert, currentPrice) {
    const { alert_type, target_value, percent_change } = alert;

    switch (alert_type) {
      case ALERT_TYPES.PRICE_ABOVE:
        return currentPrice >= target_value;

      case ALERT_TYPES.PRICE_BELOW:
        return currentPrice <= target_value;

      case ALERT_TYPES.PERCENT_CHANGE:
        // This would need historical data
        return false;

      case ALERT_TYPES.VOLUME_SPIKE:
        // This would need volume data
        return false;

      default:
        return false;
    }
  }

  // Check all active alerts
  async checkAllAlerts(priceUpdates) {
    const activeAlerts = await Alert.getActiveAlerts();
    const triggeredAlerts = [];

    for (const alert of activeAlerts) {
      const priceData = priceUpdates.find((p) => p.stock_id === alert.stock_id);

      if (!priceData) continue;

      const shouldTrigger = await this.checkAlertCondition(alert, priceData.close_price);

      if (shouldTrigger && !alert.is_triggered) {
        await Alert.update(alert.id, {
          is_triggered: true,
          triggered_at: new Date(),
          trigger_count: alert.trigger_count + 1,
        });

        triggeredAlerts.push({
          ...alert,
          current_price: priceData.close_price,
        });

        logger.info(`Alert triggered: ${alert.symbol} at $${priceData.close_price}`);
      }
    }

    return triggeredAlerts;
  }

  // Reset alerts for next cycle
  async resetAlerts() {
    const activeAlerts = await Alert.getActiveAlerts();

    for (const alert of activeAlerts) {
      if (alert.is_triggered) {
        await Alert.update(alert.id, { is_triggered: false });
      }
    }
  }
}

module.exports = new AlertService();
