// controllers/portfolioController.js
const Portfolio = require('../models/Portfolio');
const Holding = require('../models/Holding');
const Transaction = require('../models/Transaction');
const Stock = require('../models/Stock');
const stockDataService = require('../services/stockDataService');
const logger = require('../utils/logger');
const { HTTP_STATUS, TRANSACTION_TYPES } = require('../config/constants');
const { truncateDecimals } = require('../utils/helpers');

class PortfolioController {
  // Get portfolio summary
  async getPortfolioSummary(req, res) {
    try {
      const portfolio = await Portfolio.getByUserId(req.user.id);

      if (!portfolio) {
        return res.status(HTTP_STATUS.NOT_FOUND).json({ error: 'Portfolio not found' });
      }

      res.json(portfolio);
    } catch (error) {
      logger.error('Get portfolio summary error:', error.message);
      res
        .status(HTTP_STATUS.INTERNAL_SERVER_ERROR)
        .json({ error: 'Failed to get portfolio' });
    }
  }

  // Get holdings
  async getHoldings(req, res) {
    try {
      const portfolio = await Portfolio.getByUserId(req.user.id);

      if (!portfolio) {
        return res.status(HTTP_STATUS.NOT_FOUND).json({ error: 'Portfolio not found' });
      }

      const holdings = await Holding.getByPortfolioId(portfolio.id);
      res.json(holdings);
    } catch (error) {
      logger.error('Get holdings error:', error.message);
      res.status(HTTP_STATUS.INTERNAL_SERVER_ERROR).json({ error: 'Failed to get holdings' });
    }
  }

  // Get transactions
  async getTransactions(req, res) {
    try {
      const { limit = 50 } = req.query;
      const portfolio = await Portfolio.getByUserId(req.user.id);

      if (!portfolio) {
        return res.status(HTTP_STATUS.NOT_FOUND).json({ error: 'Portfolio not found' });
      }

      const transactions = await Transaction.getByPortfolioId(
        portfolio.id,
        parseInt(limit)
      );
      res.json(transactions);
    } catch (error) {
      logger.error('Get transactions error:', error.message);
      res
        .status(HTTP_STATUS.INTERNAL_SERVER_ERROR)
        .json({ error: 'Failed to get transactions' });
    }
  }

  // Buy stock
  async buyStock(req, res) {
    try {
      const { stock_id, quantity, price } = req.body;

      if (!stock_id || !quantity || !price) {
        return res
          .status(HTTP_STATUS.BAD_REQUEST)
          .json({ error: 'Stock ID, quantity, and price required' });
      }

      const portfolio = await Portfolio.getByUserId(req.user.id);
      if (!portfolio) {
        return res.status(HTTP_STATUS.NOT_FOUND).json({ error: 'Portfolio not found' });
      }

      const totalCost = truncateDecimals(quantity * price, 2);

      // Check cash balance
      if (portfolio.cash_balance < totalCost) {
        return res.status(HTTP_STATUS.BAD_REQUEST).json({ error: 'Insufficient cash balance' });
      }

      // Add holding
      await Holding.upsert(portfolio.id, stock_id, quantity, price);

      // Create transaction
      await Transaction.create({
        portfolio_id: portfolio.id,
        stock_id,
        transaction_type: TRANSACTION_TYPES.BUY,
        quantity,
        price,
        total_amount: totalCost,
      });

      // Update portfolio cash
      const newCashBalance = truncateDecimals(portfolio.cash_balance - totalCost, 2);
      await Portfolio.updateTotals(portfolio.id, {
        total_value: newCashBalance, // This will be recalculated properly
        cash_balance: newCashBalance,
        total_gain_loss: portfolio.total_gain_loss,
        total_gain_loss_percent: portfolio.total_gain_loss_percent,
      });

      logger.info(`Buy transaction: user=${req.user.id}, stock=${stock_id}, qty=${quantity}`);

      res.status(HTTP_STATUS.CREATED).json({ message: 'Stock purchased successfully' });
    } catch (error) {
      logger.error('Buy stock error:', error.message);
      res.status(HTTP_STATUS.INTERNAL_SERVER_ERROR).json({ error: 'Failed to buy stock' });
    }
  }

  // Sell stock
  async sellStock(req, res) {
    try {
      const { stock_id, quantity, price } = req.body;

      if (!stock_id || !quantity || !price) {
        return res
          .status(HTTP_STATUS.BAD_REQUEST)
          .json({ error: 'Stock ID, quantity, and price required' });
      }

      const portfolio = await Portfolio.getByUserId(req.user.id);
      if (!portfolio) {
        return res.status(HTTP_STATUS.NOT_FOUND).json({ error: 'Portfolio not found' });
      }

      const holding = await Holding.findByPortfolioAndStock(portfolio.id, stock_id);
      if (!holding || holding.quantity < quantity) {
        return res
          .status(HTTP_STATUS.BAD_REQUEST)
          .json({ error: 'Insufficient quantity to sell' });
      }

      const totalProceeds = truncateDecimals(quantity * price, 2);
      const gainLoss = truncateDecimals(
        totalProceeds - quantity * holding.average_cost,
        2
      );

      // Update holding
      const newQuantity = truncateDecimals(holding.quantity - quantity, 2);
      await Holding.update(holding.id, {
        quantity: newQuantity,
      });

      // Delete if zero
      if (newQuantity === 0) {
        await Holding.delete(holding.id);
      }

      // Create transaction
      await Transaction.create({
        portfolio_id: portfolio.id,
        stock_id,
        transaction_type: TRANSACTION_TYPES.SELL,
        quantity,
        price,
        total_amount: totalProceeds,
        notes: `Gain/Loss: $${gainLoss}`,
      });

      // Update portfolio cash
      const newCashBalance = truncateDecimals(portfolio.cash_balance + totalProceeds, 2);
      await Portfolio.updateTotals(portfolio.id, {
        total_value: newCashBalance,
        cash_balance: newCashBalance,
        total_gain_loss: truncateDecimals(portfolio.total_gain_loss + gainLoss, 2),
        total_gain_loss_percent: portfolio.total_gain_loss_percent,
      });

      logger.info(`Sell transaction: user=${req.user.id}, stock=${stock_id}, qty=${quantity}`);

      res.json({ message: 'Stock sold successfully', gainLoss });
    } catch (error) {
      logger.error('Sell stock error:', error.message);
      res.status(HTTP_STATUS.INTERNAL_SERVER_ERROR).json({ error: 'Failed to sell stock' });
    }
  }
}

module.exports = new PortfolioController();
