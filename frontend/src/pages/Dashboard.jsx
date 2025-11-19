// src/pages/Dashboard.jsx
import { useEffect, useState } from 'react';
import { usePortfolioStore } from '../store/portfolioStore';
import { useStockStore } from '../store/stockStore';
import { Stat } from '../components/Common/Stat';
import { Card } from '../components/Common/Card';
import { Table } from '../components/Common/Table';
import { Badge } from '../components/Common/Badge';
import { formatCurrency, formatPercent } from '../utils/formatters';
import { portfolioService } from '../services/portfolioService';

export function Dashboard() {
  const [loading, setLoading] = useState(true);
  const portfolio = usePortfolioStore((state) => state.portfolio);
  const holdings = usePortfolioStore((state) => state.holdings);
  const fetchPortfolio = usePortfolioStore((state) => state.fetchPortfolio);
  const fetchHoldings = usePortfolioStore((state) => state.fetchHoldings);

  useEffect(() => {
    const loadData = async () => {
      try {
        setLoading(true);
        await fetchPortfolio();
        await fetchHoldings();
      } catch (error) {
        console.error('Failed to load portfolio:', error);
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, [fetchPortfolio, fetchHoldings]);

  const topHoldings = holdings?.slice(0, 5) || [];
  const gainLossPercent = portfolio?.total_gain_loss_percent || 0;

  const holdingsColumns = [
    { key: 'stock_name', label: 'Stock' },
    { key: 'quantity', label: 'Qty' },
    {
      key: 'current_price',
      label: 'Price',
      render: (val) => formatCurrency(val),
    },
    {
      key: 'current_value',
      label: 'Value',
      render: (val) => formatCurrency(val),
    },
    {
      key: 'gain_loss_percent',
      label: 'Return',
      render: (val) => (
        <span className={val >= 0 ? 'text-green-600' : 'text-red-600'}>
          {formatPercent(val)}
        </span>
      ),
    },
  ];

  return (
    <div className="space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
          Dashboard
        </h1>
        <p className="text-gray-600 dark:text-gray-400 mt-1">
          Welcome back! Here's your portfolio overview.
        </p>
      </div>

      {/* Key Stats */}
      {loading ? (
        <div className="text-center text-gray-500">Loading...</div>
      ) : (
        <>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <Stat
              label="Total Value"
              value={formatCurrency(portfolio?.total_value || 0)}
              change={gainLossPercent}
              icon="💰"
            />
            <Stat
              label="Cash Balance"
              value={formatCurrency(portfolio?.cash_balance || 0)}
              icon="💵"
            />
            <Stat
              label="Total Gain/Loss"
              value={formatCurrency(Math.abs(portfolio?.total_gain_loss || 0))}
              change={gainLossPercent}
              icon={gainLossPercent >= 0 ? '📈' : '📉'}
            />
            <Stat
              label="Holdings"
              value={holdings?.length || 0}
              icon="📊"
            />
          </div>

          {/* Top Holdings */}
          <Card>
            <div className="mb-4">
              <h2 className="text-xl font-bold text-gray-900 dark:text-white">
                Top Holdings
              </h2>
              <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
                Your 5 largest positions
              </p>
            </div>
            <Table
              columns={holdingsColumns}
              data={topHoldings}
              loading={loading}
            />
          </Card>

          {/* Quick Stats */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Card>
              <h3 className="font-semibold text-gray-900 dark:text-white mb-2">
                Portfolio Allocation
              </h3>
              <p className="text-sm text-gray-600 dark:text-gray-400">
                {holdings?.length || 0} stocks in {holdings?.length || 0} different positions
              </p>
            </Card>

            <Card>
              <h3 className="font-semibold text-gray-900 dark:text-white mb-2">
                Best Performer
              </h3>
              {topHoldings[0] && (
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  {topHoldings[0].stock_symbol}{' '}
                  <Badge variant="success">
                    {formatPercent(topHoldings[0].gain_loss_percent)}
                  </Badge>
                </p>
              )}
            </Card>

            <Card>
              <h3 className="font-semibold text-gray-900 dark:text-white mb-2">
                Diversification
              </h3>
              <p className="text-sm text-gray-600 dark:text-gray-400">
                Well distributed across {holdings?.length || 0} stocks
              </p>
            </Card>
          </div>
        </>
      )}
    </div>
  );
}
