// controllers/watchlistController.js
const Watchlist = require('../models/Watchlist');
const Stock = require('../models/Stock');
const logger = require('../utils/logger');
const { HTTP_STATUS } = require('../config/constants');

class WatchlistController {
  // Get user watchlists
  async getUserWatchlists(req, res) {
    try {
      const watchlists = await Watchlist.getUserWatchlists(req.user.id);
      res.json(watchlists);
    } catch (error) {
      logger.error('Get watchlists error:', error.message);
      res
        .status(HTTP_STATUS.INTERNAL_SERVER_ERROR)
        .json({ error: 'Failed to get watchlists' });
    }
  }

  // Create watchlist
  async createWatchlist(req, res) {
    try {
      const { name, description } = req.body;

      if (!name) {
        return res.status(HTTP_STATUS.BAD_REQUEST).json({ error: 'Name is required' });
      }

      const watchlistId = await Watchlist.create(req.user.id, name, description);

      res.status(HTTP_STATUS.CREATED).json({
        id: watchlistId,
        message: 'Watchlist created successfully',
      });
    } catch (error) {
      logger.error('Create watchlist error:', error.message);
      res
        .status(HTTP_STATUS.INTERNAL_SERVER_ERROR)
        .json({ error: 'Failed to create watchlist' });
    }
  }

  // Update watchlist
  async updateWatchlist(req, res) {
    try {
      const { id } = req.params;
      const { name, description } = req.body;

      const watchlist = await Watchlist.findById(id);
      if (!watchlist || watchlist.user_id !== req.user.id) {
        return res.status(HTTP_STATUS.FORBIDDEN).json({ error: 'Unauthorized' });
      }

      await Watchlist.update(id, { name, description });

      res.json({ message: 'Watchlist updated successfully' });
    } catch (error) {
      logger.error('Update watchlist error:', error.message);
      res
        .status(HTTP_STATUS.INTERNAL_SERVER_ERROR)
        .json({ error: 'Failed to update watchlist' });
    }
  }

  // Delete watchlist
  async deleteWatchlist(req, res) {
    try {
      const { id } = req.params;

      const watchlist = await Watchlist.findById(id);
      if (!watchlist || watchlist.user_id !== req.user.id) {
        return res.status(HTTP_STATUS.FORBIDDEN).json({ error: 'Unauthorized' });
      }

      await Watchlist.delete(id);

      res.json({ message: 'Watchlist deleted successfully' });
    } catch (error) {
      logger.error('Delete watchlist error:', error.message);
      res
        .status(HTTP_STATUS.INTERNAL_SERVER_ERROR)
        .json({ error: 'Failed to delete watchlist' });
    }
  }

  // Get watchlist stocks
  async getWatchlistStocks(req, res) {
    try {
      const { id } = req.params;

      const watchlist = await Watchlist.findById(id);
      if (!watchlist || watchlist.user_id !== req.user.id) {
        return res.status(HTTP_STATUS.FORBIDDEN).json({ error: 'Unauthorized' });
      }

      const stocks = await Watchlist.getStocks(id);
      res.json(stocks);
    } catch (error) {
      logger.error('Get watchlist stocks error:', error.message);
      res
        .status(HTTP_STATUS.INTERNAL_SERVER_ERROR)
        .json({ error: 'Failed to get stocks' });
    }
  }

  // Add stock to watchlist
  async addStockToWatchlist(req, res) {
    try {
      const { id } = req.params;
      const { stock_id } = req.body;

      if (!stock_id) {
        return res.status(HTTP_STATUS.BAD_REQUEST).json({ error: 'Stock ID required' });
      }

      const watchlist = await Watchlist.findById(id);
      if (!watchlist || watchlist.user_id !== req.user.id) {
        return res.status(HTTP_STATUS.FORBIDDEN).json({ error: 'Unauthorized' });
      }

      const result = await Watchlist.addStock(id, stock_id);

      if (!result) {
        return res.status(HTTP_STATUS.CONFLICT).json({ error: 'Stock already in watchlist' });
      }

      res.status(HTTP_STATUS.CREATED).json({ message: 'Stock added to watchlist' });
    } catch (error) {
      logger.error('Add stock to watchlist error:', error.message);
      res
        .status(HTTP_STATUS.INTERNAL_SERVER_ERROR)
        .json({ error: 'Failed to add stock' });
    }
  }

  // Remove stock from watchlist
  async removeStockFromWatchlist(req, res) {
    try {
      const { id, stock_id } = req.params;

      const watchlist = await Watchlist.findById(id);
      if (!watchlist || watchlist.user_id !== req.user.id) {
        return res.status(HTTP_STATUS.FORBIDDEN).json({ error: 'Unauthorized' });
      }

      await Watchlist.removeStock(id, stock_id);

      res.json({ message: 'Stock removed from watchlist' });
    } catch (error) {
      logger.error('Remove stock from watchlist error:', error.message);
      res
        .status(HTTP_STATUS.INTERNAL_SERVER_ERROR)
        .json({ error: 'Failed to remove stock' });
    }
  }
}

module.exports = new WatchlistController();
