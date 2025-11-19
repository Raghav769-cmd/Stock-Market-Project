-- database/init.sql
-- Create database
CREATE DATABASE IF NOT EXISTS stock_market_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE stock_market_db;

-- Users Table
CREATE TABLE users (
  id INT PRIMARY KEY AUTO_INCREMENT,
  username VARCHAR(50) UNIQUE NOT NULL,
  email VARCHAR(100) UNIQUE NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  first_name VARCHAR(50),
  last_name VARCHAR(50),
  avatar_url VARCHAR(255),
  theme ENUM('light', 'dark') DEFAULT 'dark',
  currency VARCHAR(3) DEFAULT 'USD',
  is_verified BOOLEAN DEFAULT FALSE,
  is_active BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX(email)
) ENGINE=InnoDB;

-- Stocks Table (cached data)
CREATE TABLE stocks (
  id INT PRIMARY KEY AUTO_INCREMENT,
  symbol VARCHAR(10) UNIQUE NOT NULL,
  company_name VARCHAR(255),
  sector VARCHAR(100),
  market_cap BIGINT,
  pe_ratio DECIMAL(10, 2),
  dividend_yield DECIMAL(5, 2),
  last_updated TIMESTAMP,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  INDEX(symbol)
) ENGINE=InnoDB;

-- Stock Prices (historical data)
CREATE TABLE stock_prices (
  id INT PRIMARY KEY AUTO_INCREMENT,
  stock_id INT NOT NULL,
  open_price DECIMAL(10, 2),
  high_price DECIMAL(10, 2),
  low_price DECIMAL(10, 2),
  close_price DECIMAL(10, 2),
  volume BIGINT,
  timestamp TIMESTAMP,
  price_interval VARCHAR(10) DEFAULT '1min',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY(stock_id) REFERENCES stocks(id) ON DELETE CASCADE,
  INDEX(stock_id),
  INDEX(timestamp)
) ENGINE=InnoDB;

-- Watchlists
CREATE TABLE watchlists (
  id INT PRIMARY KEY AUTO_INCREMENT,
  user_id INT NOT NULL,
  name VARCHAR(100) DEFAULT 'My Watchlist',
  description TEXT,
  is_default BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY(user_id) REFERENCES users(id) ON DELETE CASCADE,
  INDEX(user_id)
) ENGINE=InnoDB;

-- Watchlist Items
CREATE TABLE watchlist_items (
  id INT PRIMARY KEY AUTO_INCREMENT,
  watchlist_id INT NOT NULL,
  stock_id INT NOT NULL,
  added_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  UNIQUE KEY(watchlist_id, stock_id),
  FOREIGN KEY(watchlist_id) REFERENCES watchlists(id) ON DELETE CASCADE,
  FOREIGN KEY(stock_id) REFERENCES stocks(id) ON DELETE CASCADE,
  INDEX(watchlist_id)
) ENGINE=InnoDB;

-- Alerts
CREATE TABLE alerts (
  id INT PRIMARY KEY AUTO_INCREMENT,
  user_id INT NOT NULL,
  stock_id INT NOT NULL,
  alert_type ENUM('price_above', 'price_below', 'percent_change', 'volume_spike') NOT NULL,
  target_value DECIMAL(10, 2),
  percent_change DECIMAL(5, 2),
  is_active BOOLEAN DEFAULT TRUE,
  is_triggered BOOLEAN DEFAULT FALSE,
  triggered_at TIMESTAMP NULL,
  trigger_count INT DEFAULT 0,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY(user_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY(stock_id) REFERENCES stocks(id) ON DELETE CASCADE,
  INDEX(user_id),
  INDEX(is_active)
) ENGINE=InnoDB;

-- Portfolio
CREATE TABLE portfolio (
  id INT PRIMARY KEY AUTO_INCREMENT,
  user_id INT UNIQUE NOT NULL,
  total_value DECIMAL(15, 2) DEFAULT 0,
  cash_balance DECIMAL(15, 2) DEFAULT 100000,
  total_gain_loss DECIMAL(15, 2) DEFAULT 0,
  total_gain_loss_percent DECIMAL(5, 2) DEFAULT 0,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY(user_id) REFERENCES users(id) ON DELETE CASCADE,
  INDEX(user_id)
) ENGINE=InnoDB;

-- Holdings
CREATE TABLE holdings (
  id INT PRIMARY KEY AUTO_INCREMENT,
  portfolio_id INT NOT NULL,
  stock_id INT NOT NULL,
  quantity DECIMAL(10, 4),
  average_cost DECIMAL(10, 2),
  current_price DECIMAL(10, 2),
  total_cost DECIMAL(15, 2),
  current_value DECIMAL(15, 2),
  gain_loss DECIMAL(15, 2),
  gain_loss_percent DECIMAL(5, 2),
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  UNIQUE KEY(portfolio_id, stock_id),
  FOREIGN KEY(portfolio_id) REFERENCES portfolio(id) ON DELETE CASCADE,
  FOREIGN KEY(stock_id) REFERENCES stocks(id) ON DELETE CASCADE,
  INDEX(portfolio_id)
) ENGINE=InnoDB;

-- Transactions
CREATE TABLE transactions (
  id INT PRIMARY KEY AUTO_INCREMENT,
  portfolio_id INT NOT NULL,
  stock_id INT NOT NULL,
  transaction_type ENUM('buy', 'sell', 'dividend') NOT NULL,
  quantity DECIMAL(10, 4),
  price DECIMAL(10, 2),
  total_amount DECIMAL(15, 2),
  notes TEXT,
  transaction_date TIMESTAMP,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY(portfolio_id) REFERENCES portfolio(id) ON DELETE CASCADE,
  FOREIGN KEY(stock_id) REFERENCES stocks(id) ON DELETE CASCADE,
  INDEX(portfolio_id),
  INDEX(transaction_date)
) ENGINE=InnoDB;

-- Sessions
CREATE TABLE sessions (
  id INT PRIMARY KEY AUTO_INCREMENT,
  user_id INT NOT NULL,
  token_hash VARCHAR(255),
  expires_at TIMESTAMP,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY(user_id) REFERENCES users(id) ON DELETE CASCADE,
  INDEX(user_id),
  INDEX(expires_at)
) ENGINE=InnoDB;

-- Notifications Log
CREATE TABLE notifications (
  id INT PRIMARY KEY AUTO_INCREMENT,
  user_id INT NOT NULL,
  type VARCHAR(50),
  title VARCHAR(255),
  message TEXT,
  is_read BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY(user_id) REFERENCES users(id) ON DELETE CASCADE,
  INDEX(user_id),
  INDEX(created_at)
) ENGINE=InnoDB;

-- Insert sample stocks for testing
INSERT INTO stocks (symbol, company_name, sector) VALUES
('AAPL', 'Apple Inc.', 'Technology'),
('GOOGL', 'Alphabet Inc.', 'Technology'),
('MSFT', 'Microsoft Corporation', 'Technology'),
('AMZN', 'Amazon.com Inc.', 'Consumer'),
('TSLA', 'Tesla Inc.', 'Automotive'),
('META', 'Meta Platforms Inc.', 'Technology'),
('NVDA', 'NVIDIA Corporation', 'Technology'),
('JPM', 'JPMorgan Chase & Co.', 'Finance'),
('V', 'Visa Inc.', 'Finance'),
('WMT', 'Walmart Inc.', 'Retail');
