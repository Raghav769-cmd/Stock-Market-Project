// middlewares/auth.js
const jwt = require('jsonwebtoken');
const logger = require('../utils/logger');

// Verify JWT Token
const verifyToken = (req, res, next) => {
  try {
    const token = req.headers.authorization?.split(' ')[1];

    if (!token) {
      return res.status(401).json({ error: 'No token provided' });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = decoded;
    next();
  } catch (error) {
    logger.error('Token verification failed', error.message);
    return res.status(401).json({ error: 'Invalid or expired token' });
  }
};

// Check if user is authenticated
const isAuthenticated = (req, res, next) => {
  if (!req.user) {
    return res.status(401).json({ error: 'Unauthorized' });
  }
  next();
};

module.exports = {
  verifyToken,
  isAuthenticated,
};
