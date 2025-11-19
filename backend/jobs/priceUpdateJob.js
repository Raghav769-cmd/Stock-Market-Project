// jobs/priceUpdateJob.js
const Stock = require('../models/Stock');
const StockPrice = require('../models/StockPrice');
const Watchlist = require('../models/Watchlist');
const stockDataService = require('../services/stockDataService');
const socketServer = require('../websocket/socketServer');
const alertService = require('../services/alertService');
const logger = require('../utils/logger');

class PriceUpdateJob {
  // Get all watched stocks
  async getWatchedStocks() {
    try {
      const stocks = await Stock.getAll(1000, 0);
      return stocks;
    } catch (error) {
      logger.error('Error getting watched stocks:', error.message);
      return [];
    }
  }

  // Update prices
  async updatePrices() {
    try {
      logger.info('Starting price update job...');

      const stocks = await this.getWatchedStocks();
      const priceUpdates = [];

      for (const stock of stocks) {
        const quoteData = await stockDataService.getQuote(stock.symbol);

        if (quoteData && quoteData.price > 0) {
          // Save price to database
          await StockPrice.create({
            stock_id: stock.id,
            open_price: quoteData.open,
            high_price: quoteData.high,
            low_price: quoteData.low,
            close_price: quoteData.price,
            volume: quoteData.volume,
          });

          priceUpdates.push({
            stock_id: stock.id,
            symbol: stock.symbol,
            price: quoteData.price,
            change: quoteData.change,
            changePercent: quoteData.changePercent,
            volume: quoteData.volume,
            close_price: quoteData.price,
            timestamp: quoteData.timestamp,
          });

          logger.debug(`Price updated: ${stock.symbol} = $${quoteData.price}`);
        }
      }

      // Broadcast price updates
      priceUpdates.forEach((update) => {
        socketServer.broadcastPriceUpdate(update);
      });

      // Check alerts
      const triggeredAlerts = await alertService.checkAllAlerts(priceUpdates);

      // Send triggered alerts to users
      for (const alert of triggeredAlerts) {
        socketServer.sendAlertToUser(alert.user_id, {
          id: alert.id,
          symbol: alert.symbol,
          type: alert.alert_type,
          current_price: alert.current_price,
          target_value: alert.target_value,
          message: `Alert triggered for ${alert.symbol} at $${alert.current_price}`,
        });
      }

      logger.info(`Price update completed: ${priceUpdates.length} stocks updated`);
    } catch (error) {
      logger.error('Price update job error:', error.message);
    }
  }

  // Start job (runs every 5-10 seconds)
  start() {
    logger.info('Price update job started');

    setInterval(() => {
      this.updatePrices();
    }, 7000); // 7 seconds (between 5-10)
  }
}

module.exports = new PriceUpdateJob();
