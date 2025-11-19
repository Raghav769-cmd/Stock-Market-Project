// src/pages/Alerts.jsx
import { useEffect, useState } from 'react';
import { useUiStore } from '../store/uiStore';
import { Card } from '../components/Common/Card';
import { Button } from '../components/Common/Button';
import { Input } from '../components/Common/Input';
import { Modal } from '../components/Common/Modal';
import { Table } from '../components/Common/Table';
import { Badge } from '../components/Common/Badge';
import { formatCurrency } from '../utils/formatters';
import { alertService } from '../services/alertService';

export function Alerts() {
  const [loading, setLoading] = useState(true);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [alerts, setAlerts] = useState([]);
  const [formData, setFormData] = useState({
    stock_id: '',
    alert_type: 'price_above',
    target_value: '',
  });

  const loadAlerts = async () => {
    try {
      setLoading(true);
      const data = await alertService.getAlerts();
      setAlerts(data);
    } catch (error) {
      console.error('Failed to load alerts:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAlerts();
  }, []);

  const handleCreateAlert = async () => {
    if (!formData.stock_id || !formData.target_value) return;

    try {
      await alertService.createAlert({
        stock_id: parseInt(formData.stock_id),
        alert_type: formData.alert_type,
        target_value: parseFloat(formData.target_value),
      });

      setFormData({ stock_id: '', alert_type: 'price_above', target_value: '' });
      setShowCreateModal(false);
      await loadAlerts();
    } catch (error) {
      console.error('Failed to create alert:', error);
    }
  };

  const handleDeleteAlert = async (alertId) => {
    try {
      await alertService.deleteAlert(alertId);
      await loadAlerts();
    } catch (error) {
      console.error('Failed to delete alert:', error);
    }
  };

  const alertsColumns = [
    { key: 'stock_symbol', label: 'Stock' },
    {
      key: 'alert_type',
      label: 'Type',
      render: (val) => {
        const typeMap = {
          price_above: 'Price Above',
          price_below: 'Price Below',
          percent_change: 'Percent Change',
          volume_spike: 'Volume Spike',
        };
        return <Badge variant="primary">{typeMap[val]}</Badge>;
      },
    },
    {
      key: 'target_value',
      label: 'Target',
      render: (val) => formatCurrency(val),
    },
    {
      key: 'is_active',
      label: 'Status',
      render: (val) => (
        <Badge variant={val ? 'success' : 'gray'}>
          {val ? 'Active' : 'Inactive'}
        </Badge>
      ),
    },
    {
      key: 'is_triggered',
      label: 'Triggered',
      render: (val) => (
        <Badge variant={val ? 'warning' : 'gray'}>
          {val ? 'Yes' : 'No'}
        </Badge>
      ),
    },
    {
      key: 'id',
      label: 'Action',
      render: (val) => (
        <Button
          variant="danger"
          size="sm"
          onClick={() => handleDeleteAlert(val)}
        >
          Delete
        </Button>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
            Alerts
          </h1>
          <p className="text-gray-600 dark:text-gray-400 mt-1">
            Get notified when prices reach your targets
          </p>
        </div>
        <Button
          onClick={() => setShowCreateModal(true)}
          variant="primary"
        >
          + New Alert
        </Button>
      </div>

      {/* Create Alert Modal */}
      <Modal
        isOpen={showCreateModal}
        onClose={() => setShowCreateModal(false)}
        title="Create Price Alert"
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
              onClick={handleCreateAlert}
              disabled={!formData.stock_id || !formData.target_value}
            >
              Create Alert
            </Button>
          </>
        }
      >
        <div className="space-y-4">
          <Input
            label="Stock Symbol"
            type="text"
            placeholder="e.g., AAPL"
            value={formData.stock_id}
            onChange={(e) => setFormData({ ...formData, stock_id: e.target.value })}
          />

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              Alert Type
            </label>
            <select
              value={formData.alert_type}
              onChange={(e) =>
                setFormData({ ...formData, alert_type: e.target.value })
              }
              className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
            >
              <option value="price_above">Price Above</option>
              <option value="price_below">Price Below</option>
              <option value="percent_change">Percent Change</option>
              <option value="volume_spike">Volume Spike</option>
            </select>
          </div>

          <Input
            label="Target Value"
            type="number"
            step="0.01"
            placeholder="e.g., 150.00"
            value={formData.target_value}
            onChange={(e) =>
              setFormData({ ...formData, target_value: e.target.value })
            }
          />
        </div>
      </Modal>

      {/* Alerts List */}
      <Card>
        {loading ? (
          <div className="text-center py-12 text-gray-500">
            Loading alerts...
          </div>
        ) : alerts && alerts.length > 0 ? (
          <>
            <h2 className="text-xl font-bold mb-4 text-gray-900 dark:text-white">
              Your Alerts ({alerts.length})
            </h2>
            <Table columns={alertsColumns} data={alerts} loading={loading} />
          </>
        ) : (
          <div className="text-center py-12">
            <p className="text-gray-500 mb-4">No alerts yet.</p>
            <Button
              onClick={() => setShowCreateModal(true)}
              variant="primary"
            >
              Create your first alert
            </Button>
          </div>
        )}
      </Card>
    </div>
  );
}
