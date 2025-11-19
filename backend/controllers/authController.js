// controllers/authController.js
const User = require('../models/User');
const Portfolio = require('../models/Portfolio');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const logger = require('../utils/logger');
const { HTTP_STATUS } = require('../config/constants');

class AuthController {
  // Register user
  async register(req, res) {
    try {
      const { username, email, password, first_name, last_name } = req.body;

      // Validate input
      if (!username || !email || !password) {
        return res
          .status(HTTP_STATUS.BAD_REQUEST)
          .json({ error: 'Username, email, and password are required' });
      }

      // Check if user exists
      const existingUser = await User.findByEmail(email);
      if (existingUser) {
        return res.status(HTTP_STATUS.CONFLICT).json({ error: 'Email already registered' });
      }

      // Hash password
      const salt = await bcrypt.genSalt(10);
      const password_hash = await bcrypt.hash(password, salt);

      // Create user
      const userId = await User.create({
        username,
        email,
        password_hash,
        first_name: first_name || '',
        last_name: last_name || '',
      });

      // Create portfolio for user
      await Portfolio.create(userId);

      logger.info(`New user registered: ${email}`);

      res.status(HTTP_STATUS.CREATED).json({
        message: 'User registered successfully',
        userId,
      });
    } catch (error) {
      logger.error('Registration error:', error.message);
      res.status(HTTP_STATUS.INTERNAL_SERVER_ERROR).json({ error: 'Registration failed' });
    }
  }

  // Login user
  async login(req, res) {
    try {
      const { email, password } = req.body;

      if (!email || !password) {
        return res
          .status(HTTP_STATUS.BAD_REQUEST)
          .json({ error: 'Email and password are required' });
      }

      const user = await User.findByEmail(email);
      if (!user) {
        return res.status(HTTP_STATUS.UNAUTHORIZED).json({ error: 'Invalid credentials' });
      }

      // Verify password
      const isPasswordValid = await bcrypt.compare(password, user.password_hash);
      if (!isPasswordValid) {
        return res.status(HTTP_STATUS.UNAUTHORIZED).json({ error: 'Invalid credentials' });
      }

      // Generate tokens
      const token = jwt.sign(
        { id: user.id, email: user.email },
        process.env.JWT_SECRET,
        { expiresIn: process.env.JWT_EXPIRE || '7d' }
      );

      const refreshToken = jwt.sign(
        { id: user.id },
        process.env.JWT_REFRESH_SECRET,
        { expiresIn: process.env.JWT_REFRESH_EXPIRE || '30d' }
      );

      logger.info(`User logged in: ${email}`);

      res.json({
        token,
        refreshToken,
        user: {
          id: user.id,
          username: user.username,
          email: user.email,
          first_name: user.first_name,
          last_name: user.last_name,
        },
      });
    } catch (error) {
      logger.error('Login error:', error.message);
      res.status(HTTP_STATUS.INTERNAL_SERVER_ERROR).json({ error: 'Login failed' });
    }
  }

  // Refresh token
  async refreshToken(req, res) {
    try {
      const { refreshToken } = req.body;

      if (!refreshToken) {
        return res
          .status(HTTP_STATUS.BAD_REQUEST)
          .json({ error: 'Refresh token is required' });
      }

      const decoded = jwt.verify(refreshToken, process.env.JWT_REFRESH_SECRET);
      const user = await User.findById(decoded.id);

      if (!user) {
        return res.status(HTTP_STATUS.UNAUTHORIZED).json({ error: 'User not found' });
      }

      const newToken = jwt.sign(
        { id: user.id, email: user.email },
        process.env.JWT_SECRET,
        { expiresIn: process.env.JWT_EXPIRE || '7d' }
      );

      res.json({ token: newToken });
    } catch (error) {
      logger.error('Token refresh error:', error.message);
      res.status(HTTP_STATUS.UNAUTHORIZED).json({ error: 'Invalid refresh token' });
    }
  }

  // Get current user
  async getCurrentUser(req, res) {
    try {
      const user = await User.findById(req.user.id);

      if (!user) {
        return res.status(HTTP_STATUS.NOT_FOUND).json({ error: 'User not found' });
      }

      res.json({
        id: user.id,
        username: user.username,
        email: user.email,
        first_name: user.first_name,
        last_name: user.last_name,
        theme: user.theme,
        currency: user.currency,
      });
    } catch (error) {
      logger.error('Get current user error:', error.message);
      res.status(HTTP_STATUS.INTERNAL_SERVER_ERROR).json({ error: 'Failed to get user' });
    }
  }

  // Update user profile
  async updateProfile(req, res) {
    try {
      const { first_name, last_name, theme, currency } = req.body;

      const updateData = {};
      if (first_name) updateData.first_name = first_name;
      if (last_name) updateData.last_name = last_name;
      if (theme) updateData.theme = theme;
      if (currency) updateData.currency = currency;

      await User.update(req.user.id, updateData);

      logger.info(`User updated: ${req.user.id}`);

      res.json({ message: 'Profile updated successfully' });
    } catch (error) {
      logger.error('Update profile error:', error.message);
      res.status(HTTP_STATUS.INTERNAL_SERVER_ERROR).json({ error: 'Failed to update profile' });
    }
  }
}

module.exports = new AuthController();
