// src/services/stockService.js
import api from './api';

export const stockService = {
  search: async (query) => {
    const { data } = await api.get('/stocks/search', { params: { q: query } });

    // Normalize response to expected client shape
    // Accept various possible API shapes and coerce to { symbol, name, price, change_percent, market_cap }
    const list = Array.isArray(data) ? data : data?.results || data?.data || [];

    const normalize = (s) => {
      if (!s) return null;
      const symbol = s.symbol || s.ticker || s.code || s.symbol?.toUpperCase();
      const name = s.name || s.company || s.company_name || s.full_name || '';

      const rawPrice = s.price ?? s.last_price ?? s.current_price ?? s.price_usd ?? s.priceUsd ?? s.lastPrice ?? s.p;
      const rawChange = s.change_percent ?? s.changePercent ?? s.percent_change ?? s.pct_change ?? s.change;
      const rawMarketCap = s.market_cap ?? s.marketCap ?? s.market_cap_usd ?? s.marketCapUsd ?? s.mkt_cap;

      const parseSafe = (v) => {
        if (v === null || v === undefined) return NaN;
        if (typeof v === 'string' && v.trim() === '') return NaN;
        return Number(v);
      };

      const price = parseSafe(rawPrice);
      const change_percent = parseSafe(rawChange);
      const market_cap = parseSafe(rawMarketCap);

      return {
        symbol,
        name,
        price: Number.isFinite(price) ? price : null,
        change_percent: Number.isFinite(change_percent) ? change_percent : null,
        market_cap: Number.isFinite(market_cap) ? market_cap : null,
        // keep raw object for debugging/extra fields
        raw: s,
      };
    };

    return list.map(normalize).filter(Boolean);
  },

  getDetails: async (symbol) => {
    const { data } = await api.get(`/stocks/${symbol}`);
    return data;
  },

  getPrice: async (symbol) => {
    const { data } = await api.get(`/stocks/${symbol}/price`);

    // Normalize common price response shapes into { price, change_percent, market_cap }
    const raw = data;
    const parseSafe = (v) => {
      if (v === null || v === undefined) return null;
      if (typeof v === 'string' && v.trim() === '') return null;
      const n = Number(v);
      return Number.isFinite(n) ? n : null;
    };

    const price = parseSafe(raw?.price ?? raw?.last_price ?? raw?.current_price ?? raw?.price_usd ?? raw?.priceUsd ?? raw?.lastPrice ?? raw?.p);
    const change_percent = parseSafe(raw?.change_percent ?? raw?.changePercent ?? raw?.percent_change ?? raw?.pct_change ?? raw?.change);
    const market_cap = parseSafe(raw?.market_cap ?? raw?.marketCap ?? raw?.market_cap_usd ?? raw?.marketCapUsd ?? raw?.mkt_cap);

    return {
      price,
      change_percent,
      market_cap,
      raw,
    };
  },

  getPriceHistory: async (symbol, limit = 100) => {
    const { data } = await api.get(`/stocks/${symbol}/history`, {
      params: { limit },
    });
    return data;
  },

  getIntradayData: async (symbol, interval = '5min') => {
    const { data } = await api.get(`/stocks/${symbol}/intraday`, {
      params: { interval },
    });
    return data;
  },
};
