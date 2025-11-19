// src/utils/formatters.js

export const formatCurrency = (value) => {
  const num = Number(value);
  if (!Number.isFinite(num)) return '-';
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(num);
};

export const formatPercent = (value) => {
  const num = Number(value);
  if (!Number.isFinite(num)) return '-';
  return `${num > 0 ? '+' : ''}${num.toFixed(2)}%`;
};

export const formatNumber = (value) => {
  const num = Number(value);
  if (!Number.isFinite(num)) return '-';
  return new Intl.NumberFormat('en-US').format(num);
};

export const formatDate = (date) => {
  return new Date(date).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
};

export const formatTime = (date) => {
  return new Date(date).toLocaleTimeString('en-US', {
    hour: '2-digit',
    minute: '2-digit',
  });
};

export const formatDateTime = (date) => {
  return `${formatDate(date)} ${formatTime(date)}`;
};

export const getPriceColor = (change) => {
  const num = Number(change);
  if (!Number.isFinite(num)) return 'text-gray-600';
  if (num > 0) return 'text-green-600';
  if (num < 0) return 'text-red-600';
  return 'text-gray-600';
};

export const getPriceBgColor = (change) => {
  const num = Number(change);
  if (!Number.isFinite(num)) return 'bg-gray-50';
  if (num > 0) return 'bg-green-50';
  if (num < 0) return 'bg-red-50';
  return 'bg-gray-50';
};

export const truncateDecimals = (value, decimals = 2) => {
  const num = Number(value);
  if (!Number.isFinite(num)) return NaN;
  const factor = Math.pow(10, decimals);
  return Math.trunc(num * factor) / factor;
};
