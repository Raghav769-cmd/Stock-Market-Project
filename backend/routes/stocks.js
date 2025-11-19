// routes/stocks.js
const express = require('express');
const stockController = require('../controllers/stockController');
const { verifyToken } = require('../middlewares/auth');

const router = express.Router();

// Public routes
router.get('/search', stockController.search.bind(stockController));
router.get('/:symbol', stockController.getStockDetails.bind(stockController));
router.get('/:symbol/price', stockController.getPrice.bind(stockController));
router.get('/:symbol/history', stockController.getPriceHistory.bind(stockController));
router.get('/:symbol/intraday', stockController.getIntradayData.bind(stockController));

module.exports = router;
