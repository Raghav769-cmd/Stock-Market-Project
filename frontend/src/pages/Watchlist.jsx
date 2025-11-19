// src/pages/Watchlist.jsx
import { useEffect, useState } from 'react';
import { useWatchlistStore } from '../store/watchlistStore';
import { Card } from '../components/Common/Card';
import { Button } from '../components/Common/Button';
import { Input } from '../components/Common/Input';
import { Modal } from '../components/Common/Modal';
import { Table } from '../components/Common/Table';
import { Badge } from '../components/Common/Badge';
import { formatCurrency, formatPercent } from '../utils/formatters';
import { watchlistService } from '../services/watchlistService';

export function Watchlist() {
  const [loading, setLoading] = useState(true);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [newListName, setNewListName] = useState('');
  const [selectedWatchlist, setSelectedWatchlist] = useState(null);

  const watchlists = useWatchlistStore((state) => state.watchlists);
  const currentWatchlist = useWatchlistStore((state) => state.currentWatchlist);
  const watchlistStocks = useWatchlistStore((state) => state.watchlistStocks);
  const fetchWatchlists = useWatchlistStore((state) => state.fetchWatchlists);
  const createWatchlist = useWatchlistStore((state) => state.createWatchlist);

  useEffect(() => {
    const loadData = async () => {
      try {
        setLoading(true);
        await fetchWatchlists();
      } catch (error) {
        console.error('Failed to load watchlists:', error);
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, [fetchWatchlists]);

  const handleCreateWatchlist = async () => {
    if (!newListName.trim()) return;

    try {
      await createWatchlist({ name: newListName });
      setNewListName('');
      setShowCreateModal(false);
    } catch (error) {
      console.error('Failed to create watchlist:', error);
    }
  };

  const stocksColumns = [
    {
      key: 'symbol',
      label: 'Symbol',
      render: (val) => (
        <span className="font-bold text-blue-600 dark:text-blue-400">{val}</span>
      ),
    },
    { key: 'company_name', label: 'Company' },
    {
      key: 'current_price',
      label: 'Price',
      render: (val) => formatCurrency(val),
    },
    {
      key: 'change_percent',
      label: 'Change',
      render: (val) => (
        <Badge variant={val >= 0 ? 'success' : 'danger'}>
          {formatPercent(val)}
        </Badge>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
            Watchlist
          </h1>
          <p className="text-gray-600 dark:text-gray-400 mt-1">
            Track your favorite stocks
          </p>
        </div>
        <Button
          onClick={() => setShowCreateModal(true)}
          variant="primary"
        >
          + New Watchlist
        </Button>
      </div>

      {/* Create Watchlist Modal */}
      <Modal
        isOpen={showCreateModal}
        onClose={() => setShowCreateModal(false)}
        title="Create Watchlist"
        footer={
          <>
            <Button
              variant="secondary"
              onClick={() => setShowCreateModal(false)}
            >
              Cancel
            </Button>
            <Button
              variant="primary"
              onClick={handleCreateWatchlist}
              disabled={!newListName.trim()}
            >
              Create
            </Button>
          </>
        }
      >
        <Input
          label="Watchlist Name"
          type="text"
          placeholder="e.g., Tech Stocks, Blue Chips"
          value={newListName}
          onChange={(e) => setNewListName(e.target.value)}
          autoFocus
        />
      </Modal>

      {/* Watchlists */}
      {loading ? (
        <Card className="text-center py-12 text-gray-500">
          Loading watchlists...
        </Card>
      ) : (
        <>
          {watchlists && watchlists.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {watchlists.map((list) => (
                <Card
                  key={list.id}
                  onClick={() => setSelectedWatchlist(list.id)}
                  className={`cursor-pointer transition-all ${
                    selectedWatchlist === list.id
                      ? 'ring-2 ring-blue-500'
                      : 'hover:shadow-lg'
                  }`}
                >
                  <h3 className="font-bold text-gray-900 dark:text-white">
                    {list.name}
                  </h3>
                  <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
                    {list.stock_count || 0} stocks
                  </p>
                </Card>
              ))}
            </div>
          ) : (
            <Card className="text-center py-12">
              <p className="text-gray-500">No watchlists yet.</p>
              <Button
                variant="primary"
                className="mt-4"
                onClick={() => setShowCreateModal(true)}
              >
                Create your first watchlist
              </Button>
            </Card>
          )}

          {/* Selected Watchlist Stocks */}
          {selectedWatchlist && watchlistStocks && watchlistStocks.length > 0 && (
            <Card>
              <h2 className="text-xl font-bold mb-4 text-gray-900 dark:text-white">
                Stocks in Watchlist
              </h2>
              <Table
                columns={stocksColumns}
                data={watchlistStocks}
                loading={loading}
              />
            </Card>
          )}
        </>
      )}
    </div>
  );
}
