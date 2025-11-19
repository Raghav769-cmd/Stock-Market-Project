// src/pages/Portfolio.jsx
import { useEffect, useState } from 'react';
import { usePortfolioStore } from '../store/portfolioStore';
import { Card } from '../components/Common/Card';
import { Table } from '../components/Common/Table';
import { Badge } from '../components/Common/Badge';
import { Stat } from '../components/Common/Stat';
import { formatCurrency, formatPercent, formatDate } from '../utils/formatters';

export function Portfolio() {
  const [loading, setLoading] = useState(true);
  const portfolio = usePortfolioStore((state) => state.portfolio);
  const holdings = usePortfolioStore((state) => state.holdings);
  const transactions = usePortfolioStore((state) => state.transactions);
  const fetchPortfolio = usePortfolioStore((state) => state.fetchPortfolio);
  const fetchHoldings = usePortfolioStore((state) => state.fetchHoldings);
  const fetchTransactions = usePortfolioStore((state) => state.fetchTransactions);

  useEffect(() => {
    const loadData = async () => {
      try {
        setLoading(true);
        await fetchPortfolio();
        await fetchHoldings();
        await fetchTransactions();
      } catch (error) {
        console.error('Failed to load portfolio:', error);
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, [fetchPortfolio, fetchHoldings, fetchTransactions]);

  const holdingsColumns = [
    { key: 'stock_symbol', label: 'Symbol' },
    { key: 'stock_name', label: 'Stock' },
    { key: 'quantity', label: 'Quantity' },
    {
      key: 'average_cost',
      label: 'Avg Cost',
      render: (val) => formatCurrency(val),
    },
    {
      key: 'current_price',
      label: 'Current Price',
      render: (val) => formatCurrency(val),
    },
    {
      key: 'current_value',
      label: 'Total Value',
      render: (val) => formatCurrency(val),
    },
    {
      key: 'gain_loss_percent',
      label: 'Return',
      render: (val) => (
        <Badge variant={val >= 0 ? 'success' : 'danger'}>
          {formatPercent(val)}
        </Badge>
      ),
    },
  ];

  const transactionsColumns = [
    {
      key: 'transaction_type',
      label: 'Type',
      render: (val) => (
        <Badge variant={val === 'buy' ? 'primary' : 'warning'}>
          {val.toUpperCase()}
        </Badge>
      ),
    },
    { key: 'stock_symbol', label: 'Symbol' },
    { key: 'quantity', label: 'Qty' },
    {
      key: 'price',
      label: 'Price',
      render: (val) => formatCurrency(val),
    },
    {
      key: 'total_amount',
      label: 'Amount',
      render: (val) => formatCurrency(val),
    },
    {
      key: 'created_at',
      label: 'Date',
      render: (val) => formatDate(val),
    },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
          Portfolio
        </h1>
        <p className="text-gray-600 dark:text-gray-400 mt-1">
          Manage your investments
        </p>
      </div>

      {loading ? (
        <Card className="text-center py-12 text-gray-500">
          Loading portfolio...
        </Card>
      ) : (
        <>
          {/* Portfolio Stats */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Stat
              label="Total Value"
              value={formatCurrency(portfolio?.total_value || 0)}
              change={portfolio?.total_gain_loss_percent || 0}
              icon="💰"
            />
            <Stat
              label="Cash Balance"
              value={formatCurrency(portfolio?.cash_balance || 0)}
              icon="💵"
            />
            <Stat
              label="Total Return"
              value={formatCurrency(Math.abs(portfolio?.total_gain_loss || 0))}
              change={portfolio?.total_gain_loss_percent || 0}
              icon={portfolio?.total_gain_loss >= 0 ? '📈' : '📉'}
            />
          </div>

          {/* Holdings */}
          <Card>
            <div className="mb-4">
              <h2 className="text-xl font-bold text-gray-900 dark:text-white">
                Holdings ({holdings?.length || 0})
              </h2>
            </div>
            {holdings && holdings.length > 0 ? (
              <Table columns={holdingsColumns} data={holdings} loading={loading} />
            ) : (
              <p className="text-gray-500 text-center py-8">
                No holdings yet. Start by buying stocks!
              </p>
            )}
          </Card>

          {/* Transactions */}
          <Card>
            <div className="mb-4">
              <h2 className="text-xl font-bold text-gray-900 dark:text-white">
                Transaction History
              </h2>
            </div>
            {transactions && transactions.length > 0 ? (
              <Table
                columns={transactionsColumns}
                data={transactions}
                loading={loading}
              />
            ) : (
              <p className="text-gray-500 text-center py-8">
                No transactions yet.
              </p>
            )}
          </Card>
        </>
      )}
    </div>
  );
}
