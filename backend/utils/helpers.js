// utils/helpers.js

// Format currency
const formatCurrency = (value) => {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
  }).format(value);
};

// Calculate percentage change
const calculatePercentChange = (oldValue, newValue) => {
  if (oldValue === 0) return 0;
  return ((newValue - oldValue) / oldValue) * 100;
};

// Format percentage
const formatPercent = (value) => {
  return parseFloat(value).toFixed(2) + '%';
};

// Generate random ID
const generateId = () => {
  return Math.random().toString(36).substr(2, 9);
};

// Sleep utility (for rate limiting)
const sleep = (ms) => {
  return new Promise((resolve) => setTimeout(resolve, ms));
};

// Validate email
const validateEmail = (email) => {
  const regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return regex.test(email);
};

// Validate stock symbol
const validateSymbol = (symbol) => {
  const regex = /^[A-Z0-9]{1,5}$/;
  return regex.test(symbol);
};

// Truncate decimal places
const truncateDecimals = (value, decimals = 2) => {
  const factor = Math.pow(10, decimals);
  return Math.trunc(value * factor) / factor;
};

module.exports = {
  formatCurrency,
  calculatePercentChange,
  formatPercent,
  generateId,
  sleep,
  validateEmail,
  validateSymbol,
  truncateDecimals,
};
