// services/stockDataService.js
const axios = require('axios');
const logger = require('../utils/logger');
const { sleep } = require('../utils/helpers');
const { API_LIMITS } = require('../config/constants');

class StockDataService {
  constructor() {
    this.baseUrl = process.env.ALPHA_VANTAGE_BASE_URL || 'https://www.alphavantage.co';
    this.apiKey = process.env.ALPHA_VANTAGE_API_KEY || 'demo';
    this.cache = new Map();
    this.lastRequestTime = 0;
  }

  // Rate limiting helper
  async rateLimit() {
    const now = Date.now();
    const timeSinceLastRequest = now - this.lastRequestTime;
    const requiredDelay = (60000 / API_LIMITS.CALLS_PER_MINUTE) * 1000;

    if (timeSinceLastRequest < requiredDelay) {
      await sleep(requiredDelay - timeSinceLastRequest);
    }

    this.lastRequestTime = Date.now();
  }

  // Get quote
  async getQuote(symbol) {
    const cacheKey = `quote_${symbol}`;
    const cached = this.cache.get(cacheKey);

    if (cached && Date.now() - cached.timestamp < API_LIMITS.CACHE_DURATION_MS) {
      return cached.data;
    }

    try {
      await this.rateLimit();

      const url = `${this.baseUrl}/query`;
      const params = {
        function: 'GLOBAL_QUOTE',
        symbol: symbol.toUpperCase(),
        apikey: this.apiKey,
      };

      const response = await axios.get(url, { params, timeout: 5000 });
      const data = response.data['Global Quote'] || {};

      if (Object.keys(data).length === 0) {
        logger.warn(`No data found for symbol: ${symbol}`);
        return null;
      }

      const quoteData = {
        symbol: data['01. symbol'] || symbol,
        price: parseFloat(data['05. price']) || 0,
        open: parseFloat(data['02. open']) || 0,
        high: parseFloat(data['03. high']) || 0,
        low: parseFloat(data['04. low']) || 0,
        volume: parseInt(data['06. volume']) || 0,
        change: parseFloat(data['09. change']) || 0,
        changePercent: parseFloat(data['10. change percent']) || 0,
        timestamp: new Date(),
      };

      this.cache.set(cacheKey, { data: quoteData, timestamp: Date.now() });
      return quoteData;
    } catch (error) {
      logger.error(`Error fetching quote for ${symbol}:`, error.message);
      return null;
    }
  }

  // Get intraday data (1-min)
  async getIntradayData(symbol, interval = '5min') {
    try {
      await this.rateLimit();

      const url = `${this.baseUrl}/query`;
      const params = {
        function: 'TIME_SERIES_INTRADAY',
        symbol: symbol.toUpperCase(),
        interval,
        apikey: this.apiKey,
      };

      const response = await axios.get(url, { params, timeout: 5000 });

      const timeSeriesKey = `Time Series (${interval})`;
      const timeSeries = response.data[timeSeriesKey] || {};

      const candles = Object.entries(timeSeries)
        .slice(0, 50)
        .map(([timestamp, data]) => ({
          timestamp,
          open: parseFloat(data['1. open']),
          high: parseFloat(data['2. high']),
          low: parseFloat(data['3. low']),
          close: parseFloat(data['4. close']),
          volume: parseInt(data['5. volume']),
        }))
        .reverse();

      return candles;
    } catch (error) {
      logger.error(`Error fetching intraday data for ${symbol}:`, error.message);
      return [];
    }
  }

  // Clear cache
  clearCache() {
    this.cache.clear();
  }
}

module.exports = new StockDataService();
