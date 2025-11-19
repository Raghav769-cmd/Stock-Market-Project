// src/pages/Stocks.jsx
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Card } from '../components/Common/Card';
import { Input } from '../components/Common/Input';
import { Button } from '../components/Common/Button';
import { Table } from '../components/Common/Table';
import { Badge } from '../components/Common/Badge';
import { formatCurrency, formatPercent } from '../utils/formatters';
import { stockService } from '../services/stockService';
import { Search, TrendingUp, TrendingDown, ArrowRight, BarChart3, Activity } from 'lucide-react';

export function Stocks() {
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState('');
  const [stocks, setStocks] = useState([]);
  const [loading, setLoading] = useState(false);

  const handleSearch = async (e) => {
    e.preventDefault();
    if (!searchQuery.trim()) return;

    setLoading(true);
    try {
      const results = await stockService.search(searchQuery);
      setStocks(results);

      // If any results are missing price, fetch the actual price asynchronously
      const missing = results.filter((r) => r && (r.price === null || r.price === undefined));
      if (missing.length > 0) {
        const promises = missing.map((m) =>
          stockService.getPrice(m.symbol)
            .then((p) => ({ symbol: m.symbol, priceData: p }))
            .catch(() => ({ symbol: m.symbol, priceData: null }))
        );

        const settled = await Promise.all(promises);
        setStocks((prev) => {
          const map = Object.fromEntries(prev.map((s) => [s.symbol, { ...s }]));
          settled.forEach((res) => {
            if (!res || !res.symbol) return;
            const item = map[res.symbol];
            if (!item) return;
            const pd = res.priceData;
            if (pd) {
              item.price = pd.price ?? item.price;
              item.change_percent = pd.change_percent ?? item.change_percent;
              item.market_cap = pd.market_cap ?? item.market_cap;
            }
          });
          return Object.values(map);
        });
      }
    } catch (error) {
      console.error('Search failed:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header Bar */}
      <div className="bg-white border-b border-gray-200 px-6 py-4">
        <div className="max-w-[1400px] mx-auto">
          <h1 className="text-2xl font-bold text-gray-900">Market</h1>
          <p className="text-gray-600 text-sm mt-1">Browse and search stocks</p>
        </div>
      </div>

      <div className="max-w-[1400px] mx-auto px-6 py-6 space-y-6">
        {/* Search Section */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <form onSubmit={handleSearch} className="flex gap-3">
            <div className="flex-1 relative">
              <Search size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" />
              <input
                type="text"
                placeholder="Search stocks by symbol or name (e.g., AAPL, Apple)"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-11 pr-4 py-3 border-2 border-gray-200 rounded-lg text-gray-900 placeholder-gray-400 focus:outline-none focus:border-blue-500 transition-all"
              />
            </div>
            <button
              type="submit"
              disabled={loading}
              className="px-8 py-3 bg-blue-600 hover:bg-blue-700 disabled:bg-gray-300 disabled:cursor-not-allowed text-white rounded-lg font-semibold transition-all shadow-sm hover:shadow"
            >
              {loading ? 'Searching...' : 'Search'}
            </button>
          </form>
        </div>

        {/* Search Results */}
        {stocks.length > 0 ? (
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
            <div className="px-6 py-4 border-b border-gray-200">
              <h2 className="text-lg font-semibold text-gray-900">
                Search Results <span className="text-gray-500 font-normal">({stocks.length})</span>
              </h2>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50 border-b border-gray-200">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wide">Symbol</th>
                    <th className="px-6 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wide">Company</th>
                    <th className="px-6 py-3 text-right text-xs font-semibold text-gray-600 uppercase tracking-wide">Price</th>
                    <th className="px-6 py-3 text-right text-xs font-semibold text-gray-600 uppercase tracking-wide">Change</th>
                    <th className="px-6 py-3 text-right text-xs font-semibold text-gray-600 uppercase tracking-wide">Market Cap</th>
                    <th className="px-6 py-3 text-center text-xs font-semibold text-gray-600 uppercase tracking-wide">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200">
                  {stocks.map((stock, index) => (
                    <tr key={index} className="hover:bg-gray-50 transition-colors">
                      <td className="px-6 py-4">
                        <span className="font-bold text-blue-600">{stock.symbol}</span>
                      </td>
                      <td className="px-6 py-4 text-gray-700">{stock.name}</td>
                      <td className="px-6 py-4 text-right text-gray-900 font-semibold">{formatCurrency(stock.price)}</td>
                      <td className="px-6 py-4 text-right">
                        <div className={`inline-flex items-center gap-1 px-2 py-1 rounded ${
                          stock.change_percent >= 0 ? 'bg-green-50 text-green-700' : 'bg-red-50 text-red-700'
                        }`}>
                          {stock.change_percent >= 0 ? (
                            <TrendingUp size={14} />
                          ) : (
                            <TrendingDown size={14} />
                          )}
                          <span className="text-sm font-semibold">{formatPercent(stock.change_percent)}</span>
                        </div>
                      </td>
                      <td className="px-6 py-4 text-right text-gray-700">{stock.market_cap ? formatCurrency(stock.market_cap / 1e9) + 'B' : '-'}</td>
                      <td className="px-6 py-4 text-center">
                        <button
                          onClick={() => navigate(`/stocks/${stock.symbol}`)}
                          className="inline-flex items-center gap-1 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-sm font-medium transition-all"
                        >
                          View Details <ArrowRight size={14} />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        ) : searchQuery && !loading ? (
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-12 text-center">
            <div className="max-w-md mx-auto">
              <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <Search size={24} className="text-gray-400" />
              </div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">No stocks found</h3>
              <p className="text-gray-600 text-sm">Try searching with a different symbol or company name.</p>
            </div>
          </div>
        ) : null}

        {/* Popular Stocks Section */}
        {!searchQuery && (
          <div>
            <div className="flex items-center justify-between mb-4">
              <div>
                <h2 className="text-xl font-bold text-gray-900">Popular Stocks</h2>
                <p className="text-gray-600 text-sm mt-1">Most traded stocks today</p>
              </div>
              <button className="px-4 py-2 text-blue-600 hover:bg-blue-50 rounded-lg text-sm font-medium transition-all">
                View All
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {[
                { symbol: 'AAPL', name: 'Apple Inc.', price: 189.50, change: 2.5, volume: '45.2M' },
                { symbol: 'GOOGL', name: 'Alphabet Inc.', price: 140.32, change: -1.2, volume: '32.1M' },
                { symbol: 'MSFT', name: 'Microsoft Corp.', price: 416.75, change: 3.1, volume: '28.5M' },
                { symbol: 'AMZN', name: 'Amazon.com Inc.', price: 189.12, change: 0.8, volume: '38.7M' },
                { symbol: 'TSLA', name: 'Tesla Inc.', price: 301.44, change: -2.3, volume: '52.3M' },
                { symbol: 'META', name: 'Meta Platforms', price: 612.15, change: 4.2, volume: '24.9M' },
              ].map((stock) => (
                <div
                  key={stock.symbol}
                  onClick={() => navigate(`/stocks/${stock.symbol}`)}
                  className="bg-white border-2 border-gray-200 rounded-lg p-5 hover:border-blue-500 hover:shadow-md cursor-pointer transition-all group"
                >
                  <div className="flex items-start justify-between mb-4">
                    <div>
                      <h3 className="font-bold text-gray-900 text-lg group-hover:text-blue-600 transition-colors">{stock.symbol}</h3>
                      <p className="text-gray-600 text-sm">{stock.name}</p>
                    </div>
                    <div className={`p-2 rounded-lg ${stock.change >= 0 ? 'bg-green-50' : 'bg-red-50'}`}>
                      {stock.change >= 0 ? (
                        <TrendingUp size={18} className="text-green-600" />
                      ) : (
                        <TrendingDown size={18} className="text-red-600" />
                      )}
                    </div>
                  </div>

                  <div className="flex items-baseline justify-between mb-3">
                    <p className="text-2xl font-bold text-gray-900">{formatCurrency(stock.price)}</p>
                    <span className={`text-sm font-semibold px-2 py-1 rounded ${
                      stock.change >= 0 ? 'bg-green-50 text-green-700' : 'bg-red-50 text-red-700'
                    }`}>
                      {stock.change >= 0 ? '+' : ''}{stock.change}%
                    </span>
                  </div>

                  <div className="flex items-center gap-2 text-xs text-gray-500">
                    <Activity size={12} />
                    <span>Volume: {stock.volume}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Market Overview Cards */}
        {!searchQuery && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-6">
            <div className="bg-linear-to-br from-blue-500 to-blue-600 rounded-lg p-6 text-white">
              <div className="flex items-center justify-between mb-2">
                <h3 className="text-sm font-medium opacity-90">Market Status</h3>
                <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></div>
              </div>
              <p className="text-2xl font-bold mb-1">Open</p>
              <p className="text-xs opacity-75">Trading hours: 9:30 AM - 4:00 PM EST</p>
            </div>

            <div className="bg-white border border-gray-200 rounded-lg p-6">
              <div className="flex items-center justify-between mb-2">
                <h3 className="text-sm font-medium text-gray-600">S&P 500</h3>
                <TrendingUp size={16} className="text-green-600" />
              </div>
              <p className="text-2xl font-bold text-gray-900 mb-1">4,783.45</p>
              <p className="text-sm text-green-600 font-semibold">+1.2% (+56.78)</p>
            </div>

            <div className="bg-white border border-gray-200 rounded-lg p-6">
              <div className="flex items-center justify-between mb-2">
                <h3 className="text-sm font-medium text-gray-600">NASDAQ</h3>
                <TrendingUp size={16} className="text-green-600" />
              </div>
              <p className="text-2xl font-bold text-gray-900 mb-1">15,095.14</p>
              <p className="text-sm text-green-600 font-semibold">+0.8% (+119.35)</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
