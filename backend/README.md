# Stock Market Backend - API Documentation

## 📋 Table of Contents
1. [Setup](#setup)
2. [Environment Variables](#environment-variables)
3. [Database Setup](#database-setup)
4. [API Endpoints](#api-endpoints)
5. [WebSocket Events](#websocket-events)
6. [Authentication](#authentication)

---

## 🚀 Setup

### 1. Install Dependencies
```bash
cd backend
npm install
```

### 2. Setup Environment Variables
```bash
cp .env.example .env
```

Edit `.env` with your configuration:
```env
PORT=5000
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=root
DB_NAME=stock_market_db
JWT_SECRET=your_secret_key_here
ALPHA_VANTAGE_API_KEY=demo
```

### 3. Install MySQL
Make sure MySQL is installed and running locally:
```bash
# macOS
brew install mysql
brew services start mysql

# Linux (Ubuntu)
sudo apt-get install mysql-server
sudo service mysql start

# Windows
# Download from https://dev.mysql.com/downloads/mysql/
```

### 4. Create Database
```bash
mysql -u root -p < database/init.sql
```

### 5. Run Development Server
```bash
npm run dev
```

Server will run on `http://localhost:5000`

---

## 🔐 Authentication

### Registration
**POST** `/api/auth/register`
```json
{
  "username": "john_doe",
  "email": "john@example.com",
  "password": "secure_password",
  "first_name": "John",
  "last_name": "Doe"
}
```

### Login
**POST** `/api/auth/login`
```json
{
  "email": "john@example.com",
  "password": "secure_password"
}
```

Response:
```json
{
  "token": "eyJhbGc...",
  "refreshToken": "eyJhbGc...",
  "user": {
    "id": 1,
    "email": "john@example.com",
    "username": "john_doe"
  }
}
```

### Refresh Token
**POST** `/api/auth/refresh`
```json
{
  "refreshToken": "eyJhbGc..."
}
```

### Social Login
- **GET** `/api/auth/google` - Google OAuth
- **GET** `/api/auth/github` - GitHub OAuth

---

## 📊 API Endpoints

### **AUTHENTICATION**
- `POST /api/auth/register` - User registration
- `POST /api/auth/login` - User login
- `POST /api/auth/refresh` - Refresh JWT
- `GET /api/auth/me` - Get current user (Protected)
- `PUT /api/auth/profile` - Update profile (Protected)
- `GET /api/auth/google` - Google OAuth
- `GET /api/auth/github` - GitHub OAuth

### **STOCKS**
- `GET /api/stocks/search?q=AAPL` - Search stocks
- `GET /api/stocks/:symbol` - Get stock details
- `GET /api/stocks/:symbol/price` - Get current price
- `GET /api/stocks/:symbol/history` - Get price history
- `GET /api/stocks/:symbol/intraday` - Get intraday data

### **WATCHLIST** (Protected)
- `GET /api/watchlist` - Get user watchlists
- `POST /api/watchlist` - Create watchlist
  ```json
  {
    "name": "Tech Stocks",
    "description": "My favorite tech companies"
  }
  ```
- `PUT /api/watchlist/:id` - Update watchlist
- `DELETE /api/watchlist/:id` - Delete watchlist
- `GET /api/watchlist/:id/stocks` - Get watchlist stocks
- `POST /api/watchlist/:id/stocks` - Add stock to watchlist
  ```json
  {
    "stock_id": 1
  }
  ```
- `DELETE /api/watchlist/:id/stocks/:stock_id` - Remove stock

### **ALERTS** (Protected)
- `GET /api/alerts` - Get user alerts
- `POST /api/alerts` - Create alert
  ```json
  {
    "stock_id": 1,
    "alert_type": "price_above",
    "target_value": 150.00
  }
  ```
- `PUT /api/alerts/:id` - Update alert
- `DELETE /api/alerts/:id` - Delete alert

### **PORTFOLIO** (Protected)
- `GET /api/portfolio` - Get portfolio summary
- `GET /api/portfolio/holdings` - Get holdings
- `GET /api/portfolio/transactions` - Get transactions
- `POST /api/portfolio/buy` - Buy stock
  ```json
  {
    "stock_id": 1,
    "quantity": 10,
    "price": 150.00
  }
  ```
- `POST /api/portfolio/sell` - Sell stock
  ```json
  {
    "stock_id": 1,
    "quantity": 5,
    "price": 155.00
  }
  ```

---

## 🔌 WebSocket Events

### **Connection**
```javascript
// Authenticate
ws.send(JSON.stringify({
  type: 'authenticate',
  token: 'your_jwt_token'
}));
```

### **Subscribe to Stock Prices**
```javascript
ws.send(JSON.stringify({
  type: 'subscribe',
  symbol: 'AAPL'
}));

// Receive price updates
ws.onmessage = (event) => {
  const data = JSON.parse(event.data);
  // data.type === 'price_update'
  // data.data = { symbol, price, change, changePercent, volume }
};
```

### **Alert Notifications**
```javascript
// Receive alert when triggered
ws.onmessage = (event) => {
  const data = JSON.parse(event.data);
  // data.type === 'alert_triggered'
  // data.data = { id, symbol, type, current_price }
};
```

### **Portfolio Updates**
```javascript
// Receive portfolio updates
ws.onmessage = (event) => {
  const data = JSON.parse(event.data);
  // data.type === 'portfolio_update'
  // data.data = { total_value, cash_balance }
};
```

---

## 📝 Example Usage

### Using cURL

**Register User**
```bash
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "username": "trader123",
    "email": "trader@example.com",
    "password": "pass123"
  }'
```

**Login**
```bash
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "trader@example.com",
    "password": "pass123"
  }'
```

**Get Stock Details**
```bash
curl http://localhost:5000/api/stocks/AAPL
```

**Buy Stock (with JWT)**
```bash
curl -X POST http://localhost:5000/api/portfolio/buy \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "stock_id": 1,
    "quantity": 10,
    "price": 150.00
  }'
```

---

## 🗄️ Database Schema

### Users
- `id` - Primary key
- `username` - Unique username
- `email` - Unique email
- `password_hash` - Hashed password (bcrypt)
- `first_name`, `last_name` - User names
- `theme` - Light or dark theme
- `currency` - Default USD

### Stocks
- `id` - Primary key
- `symbol` - Stock ticker symbol (unique)
- `company_name` - Company name
- `sector` - Industry sector

### Watchlists
- `id` - Primary key
- `user_id` - Foreign key to users
- `name` - Watchlist name
- `description` - Optional description

### Alerts
- `id` - Primary key
- `user_id` - Foreign key to users
- `stock_id` - Foreign key to stocks
- `alert_type` - price_above, price_below, percent_change, volume_spike
- `target_value` - Target price
- `is_active` - Is alert active
- `is_triggered` - Has alert been triggered

### Portfolio
- `id` - Primary key
- `user_id` - Foreign key to users (unique)
- `cash_balance` - Available cash ($100,000 starting)
- `total_value` - Total portfolio value
- `total_gain_loss` - Total profit/loss

### Holdings
- `id` - Primary key
- `portfolio_id` - Foreign key to portfolio
- `stock_id` - Foreign key to stocks
- `quantity` - Number of shares
- `average_cost` - Average cost per share
- `current_price` - Current price per share

### Transactions
- `id` - Primary key
- `portfolio_id` - Foreign key to portfolio
- `stock_id` - Foreign key to stocks
- `transaction_type` - buy, sell, dividend
- `quantity` - Number of shares
- `price` - Price per share
- `total_amount` - Total transaction amount

---

## ⚙️ Configuration

### Alert Types
- `price_above` - Alert when price goes above target
- `price_below` - Alert when price goes below target
- `percent_change` - Alert on percentage change
- `volume_spike` - Alert on volume spike

### Transaction Types
- `buy` - Stock purchase
- `sell` - Stock sale
- `dividend` - Dividend received

---

## 🐛 Troubleshooting

### Database Connection Error
```
Error: connect ECONNREFUSED 127.0.0.1:3306
```
Solution: Make sure MySQL is running
```bash
brew services start mysql  # macOS
sudo service mysql start   # Linux
```

### JWT Token Expired
Response: `Invalid or expired token`
Solution: Use the refresh token endpoint to get a new token

### Rate Limit Error
Alpha Vantage free tier allows 5 calls per minute. The app caches data for 1 minute.

---

## 📚 Next Steps

1. Setup frontend (React + Tailwind + shadcn/ui)
2. Connect real-time WebSocket client
3. Add more stocks to watchlist
4. Create alerts for stocks
5. Buy/sell stocks through portfolio

---

## 📞 Support

For issues or questions, check the logs:
```bash
npm run dev  # Shows console logs
```
