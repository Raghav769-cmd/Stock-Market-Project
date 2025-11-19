-- Add missing tables to stock_market_db
USE stock_market_db;

-- Portfolio Table
CREATE TABLE IF NOT EXISTS portfolio (
  id INT PRIMARY KEY AUTO_INCREMENT,
  user_id INT NOT NULL UNIQUE,
  cash_balance DECIMAL(15, 2) DEFAULT 100000.00,
  total_value DECIMAL(15, 2) DEFAULT 100000.00,
  total_gain_loss DECIMAL(15, 2) DEFAULT 0.00,
  total_gain_loss_percent DECIMAL(7, 2) DEFAULT 0.00,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY(user_id) REFERENCES users(id) ON DELETE CASCADE,
  INDEX(user_id)
) ENGINE=InnoDB;

-- Holdings (User's stock positions)
CREATE TABLE IF NOT EXISTS holdings (
  id INT PRIMARY KEY AUTO_INCREMENT,
  portfolio_id INT NOT NULL,
  stock_id INT NOT NULL,
  quantity INT NOT NULL DEFAULT 0,
  average_cost DECIMAL(10, 2) NOT NULL,
  total_cost DECIMAL(15, 2),
  current_price DECIMAL(10, 2),
  current_value DECIMAL(15, 2),
  gain_loss DECIMAL(15, 2),
  gain_loss_percent DECIMAL(7, 2),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  UNIQUE KEY(portfolio_id, stock_id),
  FOREIGN KEY(portfolio_id) REFERENCES portfolio(id) ON DELETE CASCADE,
  FOREIGN KEY(stock_id) REFERENCES stocks(id) ON DELETE CASCADE,
  INDEX(portfolio_id)
) ENGINE=InnoDB;

-- Transactions (Buy/Sell history)
CREATE TABLE IF NOT EXISTS transactions (
  id INT PRIMARY KEY AUTO_INCREMENT,
  portfolio_id INT NOT NULL,
  stock_id INT NOT NULL,
  transaction_type ENUM('buy', 'sell') NOT NULL,
  quantity INT NOT NULL,
  price DECIMAL(10, 2) NOT NULL,
  total_amount DECIMAL(15, 2) NOT NULL,
  commission DECIMAL(10, 2) DEFAULT 0.00,
  notes TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY(portfolio_id) REFERENCES portfolio(id) ON DELETE CASCADE,
  FOREIGN KEY(stock_id) REFERENCES stocks(id) ON DELETE CASCADE,
  INDEX(portfolio_id),
  INDEX(created_at)
) ENGINE=InnoDB;

-- Watchlists
CREATE TABLE IF NOT EXISTS watchlists (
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
CREATE TABLE IF NOT EXISTS watchlist_items (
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
CREATE TABLE IF NOT EXISTS alerts (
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

-- Sessions
CREATE TABLE IF NOT EXISTS sessions (
  id INT PRIMARY KEY AUTO_INCREMENT,
  user_id INT NOT NULL,
  token VARCHAR(500),
  refresh_token VARCHAR(500),
  is_active BOOLEAN DEFAULT TRUE,
  expires_at TIMESTAMP,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY(user_id) REFERENCES users(id) ON DELETE CASCADE,
  INDEX(user_id)
) ENGINE=InnoDB;

-- Notifications
CREATE TABLE IF NOT EXISTS notifications (
  id INT PRIMARY KEY AUTO_INCREMENT,
  user_id INT NOT NULL,
  title VARCHAR(255),
  message TEXT,
  type ENUM('alert', 'transaction', 'system') DEFAULT 'system',
  is_read BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY(user_id) REFERENCES users(id) ON DELETE CASCADE,
  INDEX(user_id),
  INDEX(is_read)
) ENGINE=InnoDB;
