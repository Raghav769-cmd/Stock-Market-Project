// config/constants.js

module.exports = {
  // HTTP Status Codes
  HTTP_STATUS: {
    OK: 200,
    CREATED: 201,
    BAD_REQUEST: 400,
    UNAUTHORIZED: 401,
    FORBIDDEN: 403,
    NOT_FOUND: 404,
    CONFLICT: 409,
    INTERNAL_SERVER_ERROR: 500,
  },

  // Alert Types
  ALERT_TYPES: {
    PRICE_ABOVE: 'price_above',
    PRICE_BELOW: 'price_below',
    PERCENT_CHANGE: 'percent_change',
    VOLUME_SPIKE: 'volume_spike',
  },

  // Transaction Types
  TRANSACTION_TYPES: {
    BUY: 'buy',
    SELL: 'sell',
    DIVIDEND: 'dividend',
  },

  // WebSocket Events
  WS_EVENTS: {
    PRICE_UPDATE: 'price_update',
    ALERT_TRIGGERED: 'alert_triggered',
    PORTFOLIO_UPDATE: 'portfolio_update',
    USER_NOTIFICATION: 'notification',
  },

  // API Limits (Alpha Vantage Free Tier)
  API_LIMITS: {
    CALLS_PER_MINUTE: 5,
    CALLS_PER_DAY: 500,
    CACHE_DURATION_MS: 60000, // 1 minute
  },

  // Default Values
  DEFAULT_STARTING_CASH: 100000,
  DEFAULT_CURRENCY: 'USD',
  DEFAULT_THEME: 'dark',
};
