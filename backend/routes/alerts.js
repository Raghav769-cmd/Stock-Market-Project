// routes/alerts.js
const express = require('express');
const alertController = require('../controllers/alertController');
const { verifyToken } = require('../middlewares/auth');

const router = express.Router();

router.use(verifyToken);

router.get('/', alertController.getUserAlerts.bind(alertController));
router.post('/', alertController.createAlert.bind(alertController));
router.put('/:id', alertController.updateAlert.bind(alertController));
router.delete('/:id', alertController.deleteAlert.bind(alertController));

module.exports = router;
