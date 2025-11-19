// routes/portfolio.js
const express = require('express');
const portfolioController = require('../controllers/portfolioController');
const { verifyToken } = require('../middlewares/auth');

const router = express.Router();

router.use(verifyToken);

router.get('/', portfolioController.getPortfolioSummary.bind(portfolioController));
router.get('/holdings', portfolioController.getHoldings.bind(portfolioController));
router.get('/transactions', portfolioController.getTransactions.bind(portfolioController));

router.post('/buy', portfolioController.buyStock.bind(portfolioController));
router.post('/sell', portfolioController.sellStock.bind(portfolioController));

module.exports = router;
