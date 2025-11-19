import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { usePortfolioStore } from '../store/portfolioStore';
import { useStockStore } from '../store/stockStore';
import { useWatchlistStore } from '../store/watchlistStore';
import { useAuthStore } from '../store/authStore';
import { Card } from '../components/Common/Card';
import { Button } from '../components/Common/Button';
import { Input } from '../components/Common/Input';
import { Modal } from '../components/Common/Modal';
import { Badge } from '../components/Common/Badge';
import { Table } from '../components/Common/Table';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, AreaChart, Area } from 'recharts';
import { 
  ArrowUpRight, 
  ArrowDownRight, 
  Heart, 
  ShoppingCart, 
  TrendingDown,
  ArrowLeft,
  ChevronRight,
  Star,
  Bell,
  BarChart3,
  TrendingUp,
  Info
} from 'lucide-react';

export function StockDetail() {
  const { symbol } = useParams();
  const navigate = useNavigate();
  const user = useAuthStore((state) => state.user);
  
  // State
  const [stock, setStock] = useState(null);
  const [priceHistory, setPriceHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showBuyModal, setShowBuyModal] = useState(false);
  const [showSellModal, setShowSellModal] = useState(false);
  const [buyQuantity, setBuyQuantity] = useState('');
  const [sellQuantity, setSellQuantity] = useState('');
  const [isInWatchlist, setIsInWatchlist] = useState(false);
  const [transactionMessage, setTransactionMessage] = useState('');

  const portfolioStore = usePortfolioStore();
  const stockStore = useStockStore();
  const watchlistStore = useWatchlistStore();

  // Load stock data
  useEffect(() => {
    const loadStockData = async () => {
      try {
        setLoading(true);
        // Generate mock price history
        const mockHistory = generateMockPriceHistory();
        setPriceHistory(mockHistory);

        // Set mock stock data
        const mockStock = {
          symbol: symbol,
          name: `${symbol} Company`,
          price: 150.25,
          change: 2.5,
          changePercent: 1.7,
          high: 155.75,
          low: 148.50,
          volume: 2500000,
          marketCap: 2.5e12,
          pe: 28.5,
          eps: 5.26,
          dividend: 1.5,
          description: 'Leading technology company providing innovative solutions.',
        };
        setStock(mockStock);

        // Check if in watchlist
        const inWatchlist = watchlistStore.watchlists?.some(
          (w) => w.stock_symbol === symbol
        );
        setIsInWatchlist(inWatchlist || false);
      } catch (error) {
        console.error('Failed to load stock data:', error);
      } finally {
        setLoading(false);
      }
    };

    loadStockData();
  }, [symbol, watchlistStore.watchlists]);

  // Generate mock price history
  const generateMockPriceHistory = () => {
    const data = [];
    const basePrice = 150;
    for (let i = 30; i >= 0; i--) {
      const date = new Date();
      date.setDate(date.getDate() - i);
      const price = basePrice + Math.random() * 10 - 5;
      data.push({
        date: date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
        price: parseFloat(price.toFixed(2)),
        volume: Math.floor(Math.random() * 5000000),
      });
    }
    return data;
  };

  // Handle buy stock
  const handleBuy = async () => {
    if (!buyQuantity || buyQuantity <= 0) {
      setTransactionMessage('Please enter a valid quantity');
      return;
    }

    try {
      // Simulate buy transaction
      await portfolioStore.fetchPortfolio();
      setTransactionMessage(`Successfully bought ${buyQuantity} shares of ${symbol}!`);
      setBuyQuantity('');
      setShowBuyModal(false);
      setTimeout(() => setTransactionMessage(''), 3000);
    } catch (error) {
      setTransactionMessage('Failed to buy stock');
    }
  };

  // Handle sell stock
  const handleSell = async () => {
    if (!sellQuantity || sellQuantity <= 0) {
      setTransactionMessage('Please enter a valid quantity');
      return;
    }

    try {
      // Simulate sell transaction
      await portfolioStore.fetchPortfolio();
      setTransactionMessage(`Successfully sold ${sellQuantity} shares of ${symbol}!`);
      setSellQuantity('');
      setShowSellModal(false);
      setTimeout(() => setTransactionMessage(''), 3000);
    } catch (error) {
      setTransactionMessage('Failed to sell stock');
    }
  };

  // Handle watchlist toggle
  const handleWatchlistToggle = async () => {
    try {
      if (isInWatchlist) {
        // Remove from watchlist
        setIsInWatchlist(false);
        setTransactionMessage('Removed from watchlist');
      } else {
        // Add to watchlist
        setIsInWatchlist(true);
        setTransactionMessage('Added to watchlist');
      }
      setTimeout(() => setTransactionMessage(''), 2000);
    } catch (error) {
      setTransactionMessage('Failed to update watchlist');
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-gray-50">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600 text-sm">Loading stock data...</p>
        </div>
      </div>
    );
  }

  if (!stock) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen bg-gray-50 gap-4">
        <p className="text-gray-600">Stock not found</p>
        <Button onClick={() => navigate('/stocks')} variant="primary">
          Back to Stocks
        </Button>
      </div>
    );
  }

  const isPositive = stock.change >= 0;
  const totalValue = stock.price * (buyQuantity || 0);

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Breadcrumb Navigation */}
      <div className="bg-white border-b border-gray-200 px-6 py-3">
        <div className="flex items-center text-sm">
          <button 
            onClick={() => navigate('/stocks')}
            className="text-blue-600 hover:text-blue-700 font-medium transition-colors"
          >
            Stocks
          </button>
          <ChevronRight size={16} className="mx-2 text-gray-400" />
          <span className="text-gray-700 font-medium">{stock.symbol}</span>
        </div>
      </div>

      <div className="max-w-[1400px] mx-auto px-6 py-6 space-y-4">
        {/* Header Section - Stock Name and Watchlist */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <div className="flex items-start justify-between mb-6">
            <div>
              <div className="flex items-center gap-3 mb-2">
                <h1 className="text-2xl font-bold text-gray-900">{stock.symbol}</h1>
                <span className="px-3 py-1 bg-blue-50 text-blue-700 text-xs font-semibold rounded-full">NASDAQ</span>
              </div>
              <p className="text-gray-600 text-sm">{stock.name}</p>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={handleWatchlistToggle}
                className={`p-2.5 rounded-lg transition-all ${
                  isInWatchlist 
                    ? 'bg-yellow-50 text-yellow-600 hover:bg-yellow-100' 
                    : 'bg-gray-100 text-gray-500 hover:bg-gray-200'
                }`}
                title={isInWatchlist ? 'Remove from watchlist' : 'Add to watchlist'}
              >
                <Star size={18} fill={isInWatchlist ? 'currentColor' : 'none'} />
              </button>
              <button className="p-2.5 rounded-lg bg-gray-100 text-gray-500 hover:bg-gray-200 transition-all">
                <Bell size={18} />
              </button>
            </div>
          </div>

          {/* Transaction Message */}
          {transactionMessage && (
            <div className="mb-4 p-3 bg-green-50 border border-green-200 rounded-lg">
              <p className="text-green-700 text-sm font-medium">{transactionMessage}</p>
            </div>
          )}

          {/* Price Display */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div>
              <div className="flex items-baseline gap-3 mb-2">
                <span className="text-4xl font-bold text-gray-900">${stock.price.toFixed(2)}</span>
                <div className={`flex items-center gap-1 px-2 py-1 rounded ${
                  isPositive ? 'bg-green-50 text-green-700' : 'bg-red-50 text-red-700'
                }`}>
                  {isPositive ? (
                    <TrendingUp size={16} />
                  ) : (
                    <TrendingDown size={16} />
                  )}
                  <span className="text-sm font-semibold">
                    {Math.abs(stock.change).toFixed(2)} ({Math.abs(stock.changePercent).toFixed(2)}%)
                  </span>
                </div>
              </div>
              <p className="text-gray-500 text-xs">As of {new Date().toLocaleTimeString()}</p>
            </div>

            <div className="grid grid-cols-4 gap-4">
              <div>
                <p className="text-gray-500 text-xs mb-1">Open</p>
                <p className="text-sm font-semibold text-gray-900">${(stock.price * 0.99).toFixed(2)}</p>
              </div>
              <div>
                <p className="text-gray-500 text-xs mb-1">High</p>
                <p className="text-sm font-semibold text-gray-900">${stock.high.toFixed(2)}</p>
              </div>
              <div>
                <p className="text-gray-500 text-xs mb-1">Low</p>
                <p className="text-sm font-semibold text-gray-900">${stock.low.toFixed(2)}</p>
              </div>
              <div>
                <p className="text-gray-500 text-xs mb-1">Volume</p>
                <p className="text-sm font-semibold text-gray-900">{(stock.volume / 1000000).toFixed(1)}M</p>
              </div>
            </div>
          </div>
        </div>

        {/* Main Content Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          {/* Left Column - Chart and Info */}
          <div className="lg:col-span-2 space-y-4">
            {/* Chart Section */}
            <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-lg font-semibold text-gray-900">Price Chart</h2>
                <div className="flex items-center gap-2">
                  <button className="px-3 py-1.5 text-xs font-medium text-gray-700 bg-gray-100 hover:bg-gray-200 rounded transition-colors">1D</button>
                  <button className="px-3 py-1.5 text-xs font-medium text-white bg-blue-600 rounded transition-colors">1M</button>
                  <button className="px-3 py-1.5 text-xs font-medium text-gray-700 bg-gray-100 hover:bg-gray-200 rounded transition-colors">3M</button>
                  <button className="px-3 py-1.5 text-xs font-medium text-gray-700 bg-gray-100 hover:bg-gray-200 rounded transition-colors">1Y</button>
                </div>
              </div>
              <div className="bg-linear-to-b from-blue-50 to-transparent rounded-lg p-4 -mx-2">
                <ResponsiveContainer width="100%" height={300}>
                  <AreaChart data={priceHistory}>
                    <defs>
                      <linearGradient id="colorPrice" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.4} />
                        <stop offset="95%" stopColor="#3b82f6" stopOpacity={0.05} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" vertical={false} />
                    <XAxis 
                      dataKey="date" 
                      stroke="#9ca3af" 
                      style={{ fontSize: '11px' }}
                      tickLine={false}
                    />
                    <YAxis 
                      stroke="#9ca3af" 
                      style={{ fontSize: '11px' }}
                      tickLine={false}
                      axisLine={false}
                    />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: 'white',
                        border: '1px solid #e5e7eb',
                        borderRadius: '8px',
                        boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)',
                      }}
                    />
                    <Area
                      type="monotone"
                      dataKey="price"
                      stroke="#3b82f6"
                      strokeWidth={2}
                      fillOpacity={1}
                      fill="url(#colorPrice)"
                      dot={false}
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Company Information */}
            <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Company Overview</h3>
              <p className="text-gray-600 text-sm leading-relaxed mb-6">
                {stock.description}
              </p>
              
              <div className="grid grid-cols-2 gap-4">
                <div className="p-4 bg-gray-50 rounded-lg border border-gray-100">
                  <p className="text-gray-500 text-xs mb-1">Market Cap</p>
                  <p className="text-base font-semibold text-gray-900">${(stock.marketCap / 1e9).toFixed(2)}B</p>
                </div>
                <div className="p-4 bg-gray-50 rounded-lg border border-gray-100">
                  <p className="text-gray-500 text-xs mb-1">P/E Ratio</p>
                  <p className="text-base font-semibold text-gray-900">{stock.pe}</p>
                </div>
                <div className="p-4 bg-gray-50 rounded-lg border border-gray-100">
                  <p className="text-gray-500 text-xs mb-1">EPS</p>
                  <p className="text-base font-semibold text-gray-900">${stock.eps.toFixed(2)}</p>
                </div>
                <div className="p-4 bg-gray-50 rounded-lg border border-gray-100">
                  <p className="text-gray-500 text-xs mb-1">Dividend Yield</p>
                  <p className="text-base font-semibold text-gray-900">{stock.dividend}%</p>
                </div>
                <div className="p-4 bg-gray-50 rounded-lg border border-gray-100">
                  <p className="text-gray-500 text-xs mb-1">52W High</p>
                  <p className="text-base font-semibold text-gray-900">${(stock.high * 1.2).toFixed(2)}</p>
                </div>
                <div className="p-4 bg-gray-50 rounded-lg border border-gray-100">
                  <p className="text-gray-500 text-xs mb-1">52W Low</p>
                  <p className="text-base font-semibold text-gray-900">${(stock.low * 0.8).toFixed(2)}</p>
                </div>
              </div>
            </div>
          </div>

          {/* Right Column - Order Panel */}
          <div className="space-y-4">
            {/* Buy Panel */}
            <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
              <div className="bg-linear-to-r from-green-500 to-green-600 px-4 py-3">
                <h3 className="text-white font-semibold flex items-center gap-2">
                  <TrendingUp size={18} />
                  Buy {stock.symbol}
                </h3>
              </div>
              <div className="p-4">
                <div className="mb-4">
                  <label className="block text-gray-700 text-sm font-medium mb-2">
                    Quantity
                  </label>
                  <input
                    type="number"
                    min="1"
                    value={buyQuantity}
                    onChange={(e) => setBuyQuantity(e.target.value)}
                    placeholder="0"
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent transition-all"
                  />
                </div>

                <div className="mb-4 p-3 bg-gray-50 rounded-lg">
                  <div className="flex justify-between text-sm mb-2">
                    <span className="text-gray-600">Price</span>
                    <span className="text-gray-900 font-medium">${stock.price.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between text-sm mb-2">
                    <span className="text-gray-600">Quantity</span>
                    <span className="text-gray-900 font-medium">{buyQuantity || 0}</span>
                  </div>
                  <div className="border-t border-gray-200 pt-2 mt-2">
                    <div className="flex justify-between">
                      <span className="text-gray-900 font-semibold">Total</span>
                      <span className="text-gray-900 font-bold text-lg">${totalValue.toFixed(2)}</span>
                    </div>
                  </div>
                </div>

                <button
                  onClick={() => setShowBuyModal(true)}
                  disabled={!buyQuantity || buyQuantity <= 0}
                  className="w-full px-4 py-3 bg-green-600 hover:bg-green-700 disabled:bg-gray-300 disabled:cursor-not-allowed text-white rounded-lg font-semibold transition-all shadow-sm hover:shadow"
                >
                  Place Buy Order
                </button>
              </div>
            </div>

            {/* Sell Panel */}
            <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
              <div className="bg-linear-to-r from-red-500 to-red-600 px-4 py-3">
                <h3 className="text-white font-semibold flex items-center gap-2">
                  <TrendingDown size={18} />
                  Sell {stock.symbol}
                </h3>
              </div>
              <div className="p-4">
                <div className="mb-4">
                  <label className="block text-gray-700 text-sm font-medium mb-2">
                    Quantity
                  </label>
                  <input
                    type="number"
                    min="1"
                    value={sellQuantity}
                    onChange={(e) => setSellQuantity(e.target.value)}
                    placeholder="0"
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-transparent transition-all"
                  />
                </div>

                <div className="mb-4 p-3 bg-gray-50 rounded-lg">
                  <div className="flex justify-between text-sm mb-2">
                    <span className="text-gray-600">Price</span>
                    <span className="text-gray-900 font-medium">${stock.price.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between text-sm mb-2">
                    <span className="text-gray-600">Quantity</span>
                    <span className="text-gray-900 font-medium">{sellQuantity || 0}</span>
                  </div>
                  <div className="border-t border-gray-200 pt-2 mt-2">
                    <div className="flex justify-between">
                      <span className="text-gray-900 font-semibold">Total</span>
                      <span className="text-gray-900 font-bold text-lg">${(stock.price * (sellQuantity || 0)).toFixed(2)}</span>
                    </div>
                  </div>
                </div>

                <button
                  onClick={() => setShowSellModal(true)}
                  disabled={!sellQuantity || sellQuantity <= 0}
                  className="w-full px-4 py-3 bg-red-600 hover:bg-red-700 disabled:bg-gray-300 disabled:cursor-not-allowed text-white rounded-lg font-semibold transition-all shadow-sm hover:shadow"
                >
                  Place Sell Order
                </button>
              </div>
            </div>

            {/* Market Status */}
            <div className="bg-linear-to-br from-blue-50 to-indigo-50 rounded-lg shadow-sm border border-blue-100 p-4">
              <div className="flex items-start gap-3">
                <div className="p-2 bg-blue-100 rounded-lg">
                  <Info size={18} className="text-blue-600" />
                </div>
                <div>
                  <h4 className="text-sm font-semibold text-gray-900 mb-1">Market Status</h4>
                  <p className="text-xs text-gray-600 leading-relaxed">
                    Markets are currently open. Trading hours: 9:30 AM - 4:00 PM EST
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Buy Modal */}
      <Modal
        isOpen={showBuyModal}
        onClose={() => setShowBuyModal(false)}
        title={`Buy ${stock.symbol}`}
      >
        <div className="space-y-4">
          <div className="bg-gray-50 p-4 rounded-lg border border-gray-200">
            <div className="flex justify-between items-center mb-2">
              <span className="text-gray-600 text-sm">Current Price</span>
              <span className="text-2xl font-bold text-gray-900">${stock.price.toFixed(2)}</span>
            </div>
          </div>

          <div>
            <label className="block text-gray-700 text-sm font-medium mb-2">
              Number of Shares
            </label>
            <input
              type="number"
              min="1"
              value={buyQuantity}
              onChange={(e) => setBuyQuantity(e.target.value)}
              placeholder="Enter quantity"
              className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg text-gray-900 placeholder-gray-400 focus:outline-none focus:border-green-500 transition-all"
            />
          </div>

          {buyQuantity && (
            <div className="bg-green-50 border-2 border-green-200 p-4 rounded-lg">
              <div className="flex justify-between items-center">
                <span className="text-green-700 text-sm font-medium">Total Cost</span>
                <span className="text-green-900 font-bold text-xl">${totalValue.toFixed(2)}</span>
              </div>
            </div>
          )}

          <div className="flex gap-3 pt-2">
            <button
              onClick={() => {
                handleBuy();
                setShowBuyModal(false);
              }}
              disabled={!buyQuantity || buyQuantity <= 0}
              className="flex-1 px-4 py-3 bg-green-600 hover:bg-green-700 disabled:bg-gray-300 disabled:cursor-not-allowed text-white rounded-lg font-semibold transition-all shadow-sm"
            >
              Confirm Buy Order
            </button>
            <button
              onClick={() => setShowBuyModal(false)}
              className="flex-1 px-4 py-3 bg-white border-2 border-gray-300 hover:bg-gray-50 text-gray-700 rounded-lg font-semibold transition-all"
            >
              Cancel
            </button>
          </div>
        </div>
      </Modal>

      {/* Sell Modal */}
      <Modal
        isOpen={showSellModal}
        onClose={() => setShowSellModal(false)}
        title={`Sell ${stock.symbol}`}
      >
        <div className="space-y-4">
          <div className="bg-gray-50 p-4 rounded-lg border border-gray-200">
            <div className="flex justify-between items-center mb-2">
              <span className="text-gray-600 text-sm">Current Price</span>
              <span className="text-2xl font-bold text-gray-900">${stock.price.toFixed(2)}</span>
            </div>
          </div>

          <div>
            <label className="block text-gray-700 text-sm font-medium mb-2">
              Number of Shares
            </label>
            <input
              type="number"
              min="1"
              value={sellQuantity}
              onChange={(e) => setSellQuantity(e.target.value)}
              placeholder="Enter quantity"
              className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg text-gray-900 placeholder-gray-400 focus:outline-none focus:border-red-500 transition-all"
            />
          </div>

          {sellQuantity && (
            <div className="bg-red-50 border-2 border-red-200 p-4 rounded-lg">
              <div className="flex justify-between items-center">
                <span className="text-red-700 text-sm font-medium">Total Revenue</span>
                <span className="text-red-900 font-bold text-xl">${(stock.price * sellQuantity).toFixed(2)}</span>
              </div>
            </div>
          )}

          <div className="flex gap-3 pt-2">
            <button
              onClick={() => {
                handleSell();
                setShowSellModal(false);
              }}
              disabled={!sellQuantity || sellQuantity <= 0}
              className="flex-1 px-4 py-3 bg-red-600 hover:bg-red-700 disabled:bg-gray-300 disabled:cursor-not-allowed text-white rounded-lg font-semibold transition-all shadow-sm"
            >
              Confirm Sell Order
            </button>
            <button
              onClick={() => setShowSellModal(false)}
              className="flex-1 px-4 py-3 bg-white border-2 border-gray-300 hover:bg-gray-50 text-gray-700 rounded-lg font-semibold transition-all"
            >
              Cancel
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
