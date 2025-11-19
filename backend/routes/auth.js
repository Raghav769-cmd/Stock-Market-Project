// routes/auth.js
const express = require('express');
const authController = require('../controllers/authController');
const { verifyToken } = require('../middlewares/auth');

const router = express.Router();

// Local auth
router.post('/register', authController.register.bind(authController));
router.post('/login', authController.login.bind(authController));
router.post('/refresh', authController.refreshToken.bind(authController));

// Protected routes
router.get('/me', verifyToken, authController.getCurrentUser.bind(authController));
router.put('/profile', verifyToken, authController.updateProfile.bind(authController));

module.exports = router;
