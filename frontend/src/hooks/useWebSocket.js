// src/hooks/useWebSocket.js
import { useEffect, useCallback } from 'react';
import websocketService from '../services/websocketService';
import { useStockStore } from '../store/stockStore';
import { useUiStore } from '../store/uiStore';
import { usePortfolioStore } from '../store/portfolioStore';

export const useWebSocket = () => {
  const updatePrice = useStockStore((state) => state.updatePrice);
  const addNotification = useUiStore((state) => state.addNotification);
  const setPortfolio = usePortfolioStore((state) => state.setPortfolio);

  useEffect(() => {
    // Connect to WebSocket
    websocketService.connect().catch((error) => {
      console.error('Failed to connect WebSocket:', error);
    });

    // Listen for price updates
    const handlePriceUpdate = (data) => {
      if (data && data.symbol) {
        updatePrice(data.symbol, data);
      }
    };

    // Listen for alerts
    const handleAlertTriggered = (data) => {
      addNotification({
        type: 'alert',
        message: data.message || `Alert triggered for ${data.symbol}`,
        severity: 'info',
      });
    };

    // Listen for portfolio updates
    const handlePortfolioUpdate = (data) => {
      setPortfolio(data);
    };

    websocketService.on('price_update', handlePriceUpdate);
    websocketService.on('alert_triggered', handleAlertTriggered);
    websocketService.on('portfolio_update', handlePortfolioUpdate);

    // Cleanup
    return () => {
      websocketService.off('price_update', handlePriceUpdate);
      websocketService.off('alert_triggered', handleAlertTriggered);
      websocketService.off('portfolio_update', handlePortfolioUpdate);
      websocketService.disconnect();
    };
  }, [updatePrice, addNotification, setPortfolio]);

  const subscribe = useCallback((symbol) => {
    websocketService.subscribe(symbol);
  }, []);

  const unsubscribe = useCallback((symbol) => {
    websocketService.unsubscribe(symbol);
  }, []);

  return { subscribe, unsubscribe };
};
