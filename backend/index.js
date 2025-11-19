// backend/index.js
require('dotenv').config();
const express = require('express');
const cors = require('cors');
const http = require('http');
const passport = require('./config/passport');
const { testConnection } = require('./config/database');
const socketServer = require('./websocket/socketServer');
const priceUpdateJob = require('./jobs/priceUpdateJob');
const logger = require('./utils/logger');
const { errorHandler } = require('./middlewares/errorHandler');

// Routes
const authRoutes = require('./routes/auth');
const stockRoutes = require('./routes/stocks');
const watchlistRoutes = require('./routes/watchlist');
const alertRoutes = require('./routes/alerts');
const portfolioRoutes = require('./routes/portfolio');

const app = express();
const server = http.createServer(app);

// PORT
const PORT = process.env.PORT || 5000;

// Middleware
app.use(express.json());
app.use(cors());
app.use(passport.initialize());

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/stocks', stockRoutes);
app.use('/api/watchlist', watchlistRoutes);
app.use('/api/alerts', alertRoutes);
app.use('/api/portfolio', portfolioRoutes);

// Health check
app.get('/health', (req, res) => {
  res.json({ status: 'ok' });
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({ error: 'Route not found' });
});

// Error handler
app.use(errorHandler);

// Initialize WebSocket
socketServer.init(server);

// Start server
const startServer = async () => {
  try {
    // Test database connection
    await testConnection();

    // Start price update job
    priceUpdateJob.start();

    server.listen(PORT, () => {
      logger.info(`Server running on port ${PORT}`);
      logger.info(`Environment: ${process.env.NODE_ENV || 'development'}`);
    });
  } catch (error) {
    logger.error('Failed to start server:', error.message);
    process.exit(1);
  }
};

startServer();

// Graceful shutdown
process.on('SIGTERM', () => {
  logger.info('SIGTERM received, shutting down gracefully');
  server.close(() => {
    logger.info('Server closed');
    process.exit(0);
  });
});


