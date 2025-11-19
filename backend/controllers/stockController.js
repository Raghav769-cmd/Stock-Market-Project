// controllers/stockController.js
const Stock = require('../models/Stock');
const StockPrice = require('../models/StockPrice');
const stockDataService = require('../services/stockDataService');
const logger = require('../utils/logger');
const { HTTP_STATUS } = require('../config/constants');
const { validateSymbol } = require('../utils/helpers');

class StockController {
  // Search stocks
  async search(req, res) {
    try {
      const { q } = req.query;

      if (!q) {
        return res.status(HTTP_STATUS.BAD_REQUEST).json({ error: 'Query parameter required' });
      }

      const stocks = await Stock.search(q);
      res.json(stocks);
    } catch (error) {
      logger.error('Stock search error:', error.message);
      res
        .status(HTTP_STATUS.INTERNAL_SERVER_ERROR)
        .json({ error: 'Search failed' });
    }
  }

  // Get stock details
  async getStockDetails(req, res) {
    try {
      const { symbol } = req.params;

      if (!validateSymbol(symbol)) {
        return res.status(HTTP_STATUS.BAD_REQUEST).json({ error: 'Invalid symbol' });
      }

      let stock = await Stock.findBySymbol(symbol);

      if (!stock) {
        // Fetch from API
        const quoteData = await stockDataService.getQuote(symbol);
        if (!quoteData) {
          return res.status(HTTP_STATUS.NOT_FOUND).json({ error: 'Stock not found' });
        }

        // Save to database
        const stockId = await Stock.upsert({
          symbol: symbol.toUpperCase(),
          company_name: symbol.toUpperCase(),
          sector: 'Unknown',
        });

        stock = await Stock.findById(stockId);
      }

      res.json(stock);
    } catch (error) {
      logger.error('Get stock details error:', error.message);
      res
        .status(HTTP_STATUS.INTERNAL_SERVER_ERROR)
        .json({ error: 'Failed to get stock details' });
    }
  }

  // Get current price
  async getPrice(req, res) {
    try {
      const { symbol } = req.params;

      if (!validateSymbol(symbol)) {
        return res.status(HTTP_STATUS.BAD_REQUEST).json({ error: 'Invalid symbol' });
      }

      const quoteData = await stockDataService.getQuote(symbol);
      if (!quoteData) {
        return res.status(HTTP_STATUS.NOT_FOUND).json({ error: 'Price data not found' });
      }

      res.json(quoteData);
    } catch (error) {
      logger.error('Get price error:', error.message);
      res
        .status(HTTP_STATUS.INTERNAL_SERVER_ERROR)
        .json({ error: 'Failed to get price' });
    }
  }

  // Get price history
  async getPriceHistory(req, res) {
    try {
      const { symbol } = req.params;
      const { limit = 100 } = req.query;

      if (!validateSymbol(symbol)) {
        return res.status(HTTP_STATUS.BAD_REQUEST).json({ error: 'Invalid symbol' });
      }

      const stock = await Stock.findBySymbol(symbol);
      if (!stock) {
        return res.status(HTTP_STATUS.NOT_FOUND).json({ error: 'Stock not found' });
      }

      const history = await StockPrice.getHistory(stock.id, parseInt(limit));
      res.json(history);
    } catch (error) {
      logger.error('Get price history error:', error.message);
      res
        .status(HTTP_STATUS.INTERNAL_SERVER_ERROR)
        .json({ error: 'Failed to get price history' });
    }
  }

  // Get intraday chart data
  async getIntradayData(req, res) {
    try {
      const { symbol } = req.params;
      const { interval = '5min' } = req.query;

      if (!validateSymbol(symbol)) {
        return res.status(HTTP_STATUS.BAD_REQUEST).json({ error: 'Invalid symbol' });
      }

      const candles = await stockDataService.getIntradayData(symbol, interval);
      res.json(candles);
    } catch (error) {
      logger.error('Get intraday data error:', error.message);
      res
        .status(HTTP_STATUS.INTERNAL_SERVER_ERROR)
        .json({ error: 'Failed to get intraday data' });
    }
  }
}

module.exports = new StockController();
