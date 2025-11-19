# Stock Market Project

Composed of a frontend single-page app and a backend API, this repository is a small but complete stock market dashboard & trading simulator used for development and testing. It includes search, detail pages, watchlists, alerts, portfolio simulation, and utilities such as realtime market status and price fetching.

This README documents the functionality provided by both the frontend and the backend, how they communicate, how to run the project locally, and notes on extending or debugging the project.

## Table of contents

- Project overview
- Tech stack
- Frontend: features & structure
- Backend: API surface
- Environment variables
- Running locally
- Build & deploy
- Common troubleshooting
- Next steps & improvements

## Project overview

This project is organized into two folders at the repository root:

- `frontend/` – React + Vite app that renders the user interface (market search, detail pages, watchlists, portfolio, alerts).
- `backend/` – API server that exposes stock data endpoints used by the frontend. (Can be a mock or real API depending on your setup.)

The frontend communicates with the backend over HTTP (configured via `VITE_API_URL`). A WebSocket URL (`VITE_WS_URL`) is also available for real-time updates if the backend exposes it.

## Tech stack

- Frontend: React 19, Vite, Tailwind CSS, Zustand (state management), Lucide icons, Recharts (charts)
- Backend: Node.js + Express-style REST API (implementation may vary in this repository)
- Utilities: Axios for HTTP, Intl for localized formatting

## Frontend — features & structure

Location: `frontend/`

High-level features:

- Global layout and components: `AppLayout`, `Navbar`, `Sidebar`, `Card`, `Button`, `Input`, `Table`, etc. — re-usable and themed.
- Market status bar in the `Navbar` that:
  - Determines open/closed state from the authoritative New York market time (ET) and displays both ET and IST equivalents for clarity.
  - Updates in real-time (periodic polling of system clock converted to the target timezone).
- Search stocks page (`src/pages/Stocks.jsx`):
  - Search input to query the backend (`/stocks/search`).
  - Displays search results in a table and a list of popular stocks when search is empty.
  - Formatting utilities (`src/utils/formatters.js`) ensure robust display of currency, percent and numbers (`-` fallback when data missing).
  - If search results lack numeric price fields, the frontend will request the true price from `/stocks/:symbol/price` and merge the data into the results so the user sees live prices.
- Stock detail page (`src/pages/StockDetail.jsx`) with charts and simulated buy/sell flows (UI-driven; can be wired to backend transactions if you implement them).
- Watchlist, Alerts, Portfolio pages wired to Zustand stores (`src/store/*`) for local state.
- Services (HTTP): `src/services/api.js` (axios instance), `src/services/stockService.js` (search, details, price, history, intraday).

Important implementation details:

- Data normalization: `stockService.search` normalizes varied backend shapes into a consistent object `{ symbol, name, price, change_percent, market_cap }` to keep the UI stable.
- Defensive formatters: `src/utils/formatters.js` returns safe fallbacks (e.g. `'-'`) for missing numeric values and prevents `NaN` from showing in the UI.
- Progressive price filling: the search page quickly shows results and then fills in missing price data by calling `getPrice` for missing rows and merging results into the state.

## Backend — API surface

Location: `backend/`

The frontend expects the backend to expose the following routes (all endpoints assumed to be prefixed with `/api` when `API_BASE_URL` contains `/api`):

- GET `/stocks/search?q={query}`
  - Returns an array of search results or an envelope like `{ results: [...] }`.
  - Each item may contain any of these fields: `symbol`, `ticker`, `code`, `name`, `company`, `price`, `last_price`, `price_usd`, `market_cap`, `marketCap`, `change_percent`, `changePercent`, etc. The frontend normalizes these.
- GET `/stocks/{symbol}`
  - Returns detailed stock information (name, price, high/low, volume, market cap, description, etc.). The frontend may use mocks if the API is not implemented.
- GET `/stocks/{symbol}/price`
  - Returns the latest price and metadata. Example normalized return used by the frontend: `{ price, change_percent, market_cap, raw }`.
- GET `/stocks/{symbol}/history?limit={n}`
  - Returns historical prices for charts (array of { date, price, volume }).
- GET `/stocks/{symbol}/intraday?interval=5min`
  - Returns intraday price series for charts.

Additional backend functionality that the frontend expects or supports:

- Authentication endpoints: `/auth/login`, `/auth/refresh` (the axios interceptor will try to refresh tokens on 401 responses).
- Alerts/watchlist/portfolio endpoints as required by your implementation (the frontend currently uses local Zustand stores and will call the backend if wired).
- Optional WebSocket endpoint: used for live price push updates (frontend reads `VITE_WS_URL` if provided).

## Environment variables

Frontend (.env):

- `VITE_API_URL` – Base URL for the API (default: `http://localhost:5000/api`)
- `VITE_WS_URL` – WebSocket URL for realtime updates (default: `ws://localhost:5000`)

Backend (.env) — typical variables (depends on backend implementation):

- `PORT` — port to run the API server
- `DATABASE_URL` or `MONGODB_URI` — database connection string (if backend persists data)
- `JWT_SECRET` — secret for signing JWTs
- `NODE_ENV` — `development` / `production`

Provide a `.env.example` or set environment variables prior to running.

## Running locally

1. Install dependencies for both projects:

```bash
# from repo root
cd frontend && npm install
cd ../backend && npm install
```

2. Run frontend:

```bash
cd frontend
npm run dev
# build for production
npm run build
```

3. Run backend (example):

```bash
cd backend
npm run dev
```

4. Open the frontend URL reported by Vite (usually `http://localhost:5173`) and ensure `VITE_API_URL` points to the backend.

## Build & deploy

- Frontend: `npm run build` will create a `dist/` folder suitable for static hosting.
- Backend: Follow your backend project's production build/deploy steps (for example, `pm2`, Docker, or a cloud provider). Make sure environment variables are set.

## Common troubleshooting

- Search returns rows with `-` or `$0.00`:
  - If you see `-` it means the backend didn't provide numeric fields and the frontend treated them as missing. The app performs a secondary `GET /stocks/{symbol}/price` to fill missing values; ensure that endpoint works.
  - If you see `$0.00` the backend returned an empty string `""` for a numeric field. Backend should return `null` or omit the field for missing values. The frontend will treat empty strings as missing after normalization.
- CORS or 401s:
  - Ensure `VITE_API_URL` is correct and the backend allows requests from the frontend origin. The frontend will try to refresh tokens on a 401 if a `refreshToken` is available in localStorage.
- Timezones and market status:
  - The market-open logic uses New York (ET) time as authoritative and displays both ET and IST equivalents. If your server is in a different timezone it doesn't affect the frontend, which computes translations locally.

## Next steps & improvements

- Add holiday calendars and pre/post-market hours to the market status helper to reflect real exchange closures.
- Implement batch price endpoints (e.g., `GET /prices?symbols=AAPL,AMZN`) for efficient fetching instead of per-symbol calls.
- Add unit/integration tests for `stockService` normalization and the formatter utilities to prevent regressions.
- Improve UX by showing skeletons/spinners in table cells while background price fetches resolve.
- Persist watchlist/alerts/backend integration for real alerts and notifications.

## Contributing

Contributions are welcome. Please open PRs against the appropriate folder (frontend/backend) and include tests for any logic you add.

---

If you want, I can add a `README` inside the `frontend/` and `backend/` folders with folder-specific commands and a `.env.example` file — tell me and I'll create them next.
