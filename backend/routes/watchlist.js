// routes/watchlist.js
const express = require('express');
const watchlistController = require('../controllers/watchlistController');
const { verifyToken } = require('../middlewares/auth');

const router = express.Router();

router.use(verifyToken);

// Watchlist CRUD
router.get('/', watchlistController.getUserWatchlists.bind(watchlistController));
router.post('/', watchlistController.createWatchlist.bind(watchlistController));
router.put('/:id', watchlistController.updateWatchlist.bind(watchlistController));
router.delete('/:id', watchlistController.deleteWatchlist.bind(watchlistController));

// Watchlist stocks
router.get('/:id/stocks', watchlistController.getWatchlistStocks.bind(watchlistController));
router.post('/:id/stocks', watchlistController.addStockToWatchlist.bind(watchlistController));
router.delete('/:id/stocks/:stock_id', watchlistController.removeStockFromWatchlist.bind(watchlistController));

module.exports = router;
