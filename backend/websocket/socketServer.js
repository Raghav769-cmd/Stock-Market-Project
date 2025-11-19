// websocket/socketServer.js
const WebSocket = require('ws');
const jwt = require('jsonwebtoken');
const logger = require('../utils/logger');
const { WS_EVENTS } = require('../config/constants');

class SocketServer {
  constructor() {
    this.wss = null;
    this.clients = new Map(); // userId -> Set of WebSocket connections
  }

  // Initialize WebSocket server
  init(server) {
    this.wss = new WebSocket.Server({ server });

    this.wss.on('connection', (ws) => {
      logger.info('WebSocket client connected');

      ws.on('message', (message) => this.handleMessage(ws, message));
      ws.on('close', () => this.handleClose(ws));
      ws.on('error', (error) => logger.error('WebSocket error:', error.message));

      // Send connection confirmation
      ws.send(JSON.stringify({ type: 'connection', status: 'connected' }));
    });

    logger.info('WebSocket server initialized');
  }

  // Handle incoming messages
  handleMessage(ws, message) {
    try {
      const data = JSON.parse(message);

      if (data.type === 'authenticate') {
        this.authenticateConnection(ws, data.token);
      } else if (data.type === 'subscribe') {
        this.handleSubscribe(ws, data);
      } else if (data.type === 'unsubscribe') {
        this.handleUnsubscribe(ws, data);
      }
    } catch (error) {
      logger.error('Message handling error:', error.message);
      ws.send(
        JSON.stringify({
          type: 'error',
          message: 'Invalid message format',
        })
      );
    }
  }

  // Authenticate WebSocket connection
  authenticateConnection(ws, token) {
    try {
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      ws.userId = decoded.id;
      ws.authenticated = true;

      if (!this.clients.has(decoded.id)) {
        this.clients.set(decoded.id, new Set());
      }
      this.clients.get(decoded.id).add(ws);

      ws.send(JSON.stringify({ type: 'authenticated', userId: decoded.id }));
      logger.info(`User ${decoded.id} authenticated on WebSocket`);
    } catch (error) {
      logger.error('Authentication error:', error.message);
      ws.send(JSON.stringify({ type: 'error', message: 'Authentication failed' }));
      ws.close();
    }
  }

  // Handle close
  handleClose(ws) {
    if (ws.userId && this.clients.has(ws.userId)) {
      this.clients.get(ws.userId).delete(ws);
      if (this.clients.get(ws.userId).size === 0) {
        this.clients.delete(ws.userId);
      }
    }
    logger.info('WebSocket client disconnected');
  }

  // Handle subscribe
  handleSubscribe(ws, data) {
    if (!ws.authenticated) {
      ws.send(JSON.stringify({ type: 'error', message: 'Not authenticated' }));
      return;
    }

    if (!ws.subscriptions) {
      ws.subscriptions = new Set();
    }

    ws.subscriptions.add(data.symbol);
    ws.send(
      JSON.stringify({
        type: 'subscribed',
        symbol: data.symbol,
      })
    );

    logger.debug(`User ${ws.userId} subscribed to ${data.symbol}`);
  }

  // Handle unsubscribe
  handleUnsubscribe(ws, data) {
    if (ws.subscriptions) {
      ws.subscriptions.delete(data.symbol);
    }
    ws.send(JSON.stringify({ type: 'unsubscribed', symbol: data.symbol }));
  }

  // Broadcast price update
  broadcastPriceUpdate(priceData) {
    const message = JSON.stringify({
      type: WS_EVENTS.PRICE_UPDATE,
      data: priceData,
    });

    this.wss.clients.forEach((ws) => {
      if (
        ws.authenticated &&
        ws.subscriptions &&
        ws.subscriptions.has(priceData.symbol) &&
        ws.readyState === WebSocket.OPEN
      ) {
        ws.send(message);
      }
    });
  }

  // Send alert to user
  sendAlertToUser(userId, alertData) {
    if (this.clients.has(userId)) {
      const message = JSON.stringify({
        type: WS_EVENTS.ALERT_TRIGGERED,
        data: alertData,
      });

      this.clients.get(userId).forEach((ws) => {
        if (ws.readyState === WebSocket.OPEN) {
          ws.send(message);
        }
      });
    }
  }

  // Send portfolio update to user
  sendPortfolioUpdate(userId, portfolioData) {
    if (this.clients.has(userId)) {
      const message = JSON.stringify({
        type: WS_EVENTS.PORTFOLIO_UPDATE,
        data: portfolioData,
      });

      this.clients.get(userId).forEach((ws) => {
        if (ws.readyState === WebSocket.OPEN) {
          ws.send(message);
        }
      });
    }
  }

  // Broadcast to all connected clients
  broadcastToAll(message) {
    const msg = JSON.stringify(message);

    this.wss.clients.forEach((ws) => {
      if (ws.readyState === WebSocket.OPEN) {
        ws.send(msg);
      }
    });
  }
}

module.exports = new SocketServer();
