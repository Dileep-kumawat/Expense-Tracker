# FinTrack — Production-Grade Expense Tracker

A full-stack personal finance tracking application built with the MERN stack (MongoDB, Express, React, Node.js), Redux Toolkit, Tailwind CSS, and Recharts.

---

## Table of Contents

1. [Architecture Overview](#architecture-overview)
2. [Folder Structure](#folder-structure)
3. [Tech Stack & Justifications](#tech-stack--justifications)
4. [Prerequisites](#prerequisites)
5. [Setup & Installation](#setup--installation)
6. [Environment Variables](#environment-variables)
7. [Running the App](#running-the-app)
8. [API Documentation](#api-documentation)
9. [Database Schema](#database-schema)
10. [Security Model](#security-model)
11. [Feature Checklist](#feature-checklist)

---

## Architecture Overview

```
┌─────────────────────────────────────────────────────────────────┐
│                        CLIENT (React)                           │
│  Vite · Redux Toolkit · React Router · React Hook Form          │
│  Recharts · Tailwind CSS · Axios (with token refresh logic)     │
└──────────────────────────┬──────────────────────────────────────┘
                           │ HTTP/REST  (Bearer JWT)
┌──────────────────────────▼──────────────────────────────────────┐
│                     EXPRESS API SERVER                          │
│  Helmet · CORS · Rate Limiter · Morgan (logs)                   │
│  Routes → Controllers → Services → Models                      │
│  JWT Access Token (15m) + Refresh Token (7d, rotated)          │
└──────────────────────────┬──────────────────────────────────────┘
                           │ Mongoose ODM
┌──────────────────────────▼──────────────────────────────────────┐
│                         MONGODB                                 │
│  Collections: users · transactions · categories                 │
│  Compound indexes · Aggregation pipelines                       │
└─────────────────────────────────────────────────────────────────┘
```

### Request Lifecycle

```
Browser → Axios (attaches Bearer token)
        → Express (Helmet, CORS, Rate Limit)
        → Auth Middleware (verifyAccessToken)
        → Route Handler
        → Controller (thin — validates, delegates)
        → Service (business logic, DB queries)
        → Mongoose Model
        → MongoDB
        → JSON response via apiResponse helpers
```

### Token Flow

```
Login → { accessToken (15m), refreshToken (7d) } stored in Redux + localStorage
      → Every request: Authorization: Bearer <accessToken>
      → On 401: Axios interceptor silently POSTs /auth/refresh-token
              → New token pair issued (refresh token rotated)
              → Original request retried transparently
      → Logout: refreshToken nulled server-side
```

---

## Folder Structure

```
expense-tracker/
├── backend/
│   ├── server.js                  # Entry point — DB connect → listen
│   ├── .env.example
│   ├── package.json
│   └── src/
│       ├── app.js                 # Express setup, middleware, routes
│       ├── config/
│       │   └── db.js              # Mongoose connection with event handlers
│       ├── models/
│       │   ├── User.js            # Schema + bcrypt hooks + toPublicJSON
│       │   ├── Transaction.js     # Schema with compound indexes
│       │   └── Category.js        # Schema with user-scoped unique name
│       ├── controllers/           # Thin HTTP handlers — parse req, call service
│       │   ├── authController.js
│       │   ├── transactionController.js
│       │   ├── categoryController.js
│       │   └── userController.js
│       ├── services/              # Business logic — DB queries, aggregations
│       │   ├── authService.js
│       │   ├── transactionService.js
│       │   └── categoryService.js
│       ├── middleware/
│       │   ├── auth.js            # JWT protect middleware
│       │   ├── errorHandler.js    # Central error handler + AppError class
│       │   ├── rateLimiter.js     # General + auth-specific limiters
│       │   └── validate.js        # express-validator chains per route
│       ├── routes/
│       │   ├── auth.js
│       │   ├── transactions.js
│       │   ├── categories.js
│       │   └── users.js
│       └── utils/
│           ├── tokenUtils.js      # JWT generate/verify helpers
│           ├── apiResponse.js     # sendSuccess / sendError / sendPaginated
│           └── defaultCategories.js  # Seed data for new users
│
└── frontend/
    ├── index.html
    ├── vite.config.js
    ├── tailwind.config.js
    ├── postcss.config.js
    ├── package.json
    └── src/
        ├── main.jsx               # ReactDOM root, Provider, BrowserRouter
        ├── App.jsx                # Route definitions, session init
        ├── index.css              # Tailwind directives + component classes
        ├── api/
        │   ├── axios.js           # Axios instance + refresh interceptor
        │   └── index.js           # authApi, transactionApi, categoryApi, userApi
        ├── store/
        │   ├── index.js           # configureStore
        │   └── slices/
        │       ├── authSlice.js   # Login/register/logout + localStorage persist
        │       ├── transactionSlice.js
        │       ├── categorySlice.js
        │       ├── dashboardSlice.js
        │       └── uiSlice.js     # darkMode, sidebar, modal state
        ├── components/
        │   ├── auth/
        │   │   └── ProtectedRoute.jsx
        │   ├── layout/
        │   │   ├── Layout.jsx
        │   │   ├── Sidebar.jsx
        │   │   └── Header.jsx
        │   ├── ui/
        │   │   ├── Modal.jsx       # Portal-based, Escape key + outside click
        │   │   └── index.jsx       # LoadingSpinner, EmptyState, StatCard
        │   ├── charts/
        │   │   └── index.jsx       # ExpensePieChart, MonthlyBarChart, TrendAreaChart
        │   └── transactions/
        │       ├── TransactionForm.jsx
        │       └── index.jsx       # TransactionList + TransactionFilters
        ├── pages/
        │   ├── DashboardPage.jsx
        │   ├── TransactionsPage.jsx
        │   ├── CategoriesPage.jsx
        │   ├── ProfilePage.jsx
        │   ├── LoginPage.jsx
        │   └── RegisterPage.jsx
        └── utils/
            ├── formatters.js       # formatCurrency, formatDate, formatPercent
            └── constants.js        # PAYMENT_METHODS, CURRENCIES, CHART_COLORS
```

---

## Tech Stack & Justifications

| Concern | Choice | Why |
|---|---|---|
| State management | Redux Toolkit | Scales better than Context for multi-slice async state; RTK's `createAsyncThunk` removes action boilerplate; dev tools are excellent |
| Form handling | React Hook Form | Uncontrolled components = no re-render on every keystroke; built-in validation integration |
| Styling | Tailwind CSS | No CSS files to maintain; dark mode via `class` strategy; consistent design tokens |
| Charts | Recharts | Composable, declarative API; built on D3; excellent React integration |
| HTTP client | Axios | Interceptor support essential for transparent token refresh; better than fetch for this |
| Server validation | express-validator | Declarative chains; separates validation from controller logic |
| Password hashing | bcryptjs | Salt rounds = 12 for adequate security without blocking the event loop too long |

---

## Prerequisites

- **Node.js** ≥ 18.x
- **MongoDB** ≥ 6.x (local) OR a MongoDB Atlas connection string
- **npm** ≥ 9.x (or yarn)

---

## Setup & Installation

### 1. Clone / extract the project

```bash
cd expense-tracker
```

### 2. Backend setup

```bash
cd backend
npm install
cp .env.example .env
# Edit .env — set MONGO_URI and strong JWT secrets (see below)
```

Generate secure secrets:
```bash
node -e "console.log(require('crypto').randomBytes(64).toString('hex'))"
# Run twice — one for JWT_ACCESS_SECRET, one for JWT_REFRESH_SECRET
```

### 3. Frontend setup

```bash
cd ../frontend
npm install
cp .env.example .env
# Only needed if your API is not on localhost:5000
```

Create `frontend/.env`:
```
VITE_API_URL=/api
```

---

## Environment Variables

### Backend `.env`

```env
NODE_ENV=development
PORT=5000

# MongoDB connection string
MONGO_URI=mongodb://localhost:27017/expense_tracker
# Or Atlas: mongodb+srv://<user>:<pass>@cluster.mongodb.net/expense_tracker

# JWT — use strong 64-character random strings
JWT_ACCESS_SECRET=<64-char-random-string>
JWT_REFRESH_SECRET=<64-char-random-string>
JWT_ACCESS_EXPIRE=15m
JWT_REFRESH_EXPIRE=7d

# Allowed frontend origins (comma-separated for multiple)
CLIENT_URL=http://localhost:5173

# Rate limiting
RATE_LIMIT_WINDOW_MS=900000   # 15 minutes
RATE_LIMIT_MAX=100             # requests per window per IP
AUTH_RATE_LIMIT_MAX=20         # stricter for /auth routes
```

---

## Running the App

### Development (two terminals)

**Terminal 1 — Backend:**
```bash
cd backend
npm run dev
# Starts nodemon on http://localhost:5000
# Look for: [MongoDB] Connected + [Server] Running on port 5000
```

**Terminal 2 — Frontend:**
```bash
cd frontend
npm run dev
# Starts Vite on http://localhost:5173
# Proxies /api → http://localhost:5000
```

Open **http://localhost:5173** in your browser.

### Production build

```bash
# Build frontend
cd frontend && npm run build
# Output: frontend/dist/

# Serve frontend as static files from Express (add to backend app.js):
# const path = require('path');
# app.use(express.static(path.join(__dirname, '../../frontend/dist')));
# app.get('*', (req, res) => res.sendFile(path.join(__dirname, '../../frontend/dist/index.html')));

# Start backend
cd backend && npm start
```

---

## API Documentation

All endpoints are prefixed with `/api`. All protected routes require:
```
Authorization: Bearer <accessToken>
```

All responses follow the envelope format:
```json
{
  "success": true,
  "message": "...",
  "data": { ... }
}
```

Errors:
```json
{
  "success": false,
  "message": "Validation failed",
  "errors": [{ "field": "email", "message": "Must be a valid email" }]
}
```

---

### Auth Routes — `/api/auth`

#### `POST /api/auth/register`
Create a new account. Seeds 16 default categories.

**Request body:**
```json
{
  "name": "Jane Smith",
  "email": "jane@example.com",
  "password": "SecurePass1",
  "currency": "USD"
}
```

**Response 201:**
```json
{
  "success": true,
  "message": "Account created successfully.",
  "data": {
    "user": { "_id": "...", "name": "Jane Smith", "email": "jane@example.com", "currency": "USD" },
    "tokens": { "accessToken": "eyJ...", "refreshToken": "eyJ..." }
  }
}
```

**Errors:** 409 (email exists), 422 (validation)

---

#### `POST /api/auth/login`

**Request body:**
```json
{ "email": "jane@example.com", "password": "SecurePass1" }
```

**Response 200:** Same structure as register.

**Errors:** 401 (invalid credentials), 422

---

#### `POST /api/auth/refresh-token`
Exchange a valid refresh token for a new token pair (rotation).

**Request body:**
```json
{ "refreshToken": "eyJ..." }
```

**Response 200:**
```json
{ "data": { "accessToken": "eyJ...", "refreshToken": "eyJ..." } }
```

**Errors:** 401 (invalid/expired token)

---

#### `POST /api/auth/logout` 🔒
Invalidates the server-side refresh token.

**Response 200:** `{ "message": "Logged out successfully." }`

---

#### `GET /api/auth/me` 🔒
Returns the current authenticated user's profile.

---

### Transaction Routes — `/api/transactions`

All routes require authentication 🔒.

#### `GET /api/transactions`
Paginated, filterable transaction list.

**Query params:**

| Param | Type | Description |
|---|---|---|
| `page` | number | Page number (default: 1) |
| `limit` | number | Per page, max 100 (default: 20) |
| `type` | string | `expense` or `income` |
| `category` | ObjectId | Filter by category ID |
| `startDate` | ISO date | Range start |
| `endDate` | ISO date | Range end |
| `search` | string | Regex search on notes |
| `paymentMethod` | string | cash/card/upi/bank_transfer/crypto/other |
| `sortBy` | string | `date` or `amount` (default: date) |
| `sortOrder` | string | `asc` or `desc` (default: desc) |

**Response 200:**
```json
{
  "data": [ { "_id": "...", "type": "expense", "amount": 42.50, "category": { "name": "Food", "color": "#f97316", "icon": "🍽️" }, "date": "2024-01-15T00:00:00.000Z", "paymentMethod": "card" } ],
  "pagination": { "currentPage": 1, "pageSize": 20, "total": 87, "totalPages": 5, "hasNextPage": true, "hasPrevPage": false }
}
```

---

#### `POST /api/transactions`
Create a transaction.

**Request body:**
```json
{
  "type": "expense",
  "amount": 42.50,
  "category": "<categoryId>",
  "date": "2024-01-15",
  "notes": "Lunch with team",
  "paymentMethod": "card",
  "isRecurring": false,
  "recurringInterval": "none"
}
```

**Response 201:** Created transaction object.

**Errors:** 404 (category not found/not yours), 422 (validation)

---

#### `PUT /api/transactions/:id`
Full update of a transaction. Same body as POST.

#### `PATCH /api/transactions/:id`
Partial update.

#### `DELETE /api/transactions/:id`
Delete. Returns `{ "data": null }`.

---

#### `GET /api/transactions/dashboard`
Single endpoint for all dashboard data. Used to minimize waterfall requests.

**Response:**
```json
{
  "data": {
    "balance": { "income": 5000, "expense": 3200, "balance": 1800 },
    "monthlySummary": { "income": 5000, "expense": 1200, "balance": 3800, "incomeCount": 2, "expenseCount": 14 },
    "categoryBreakdown": [
      { "name": "Food & Dining", "color": "#f97316", "icon": "🍽️", "total": 420, "count": 8 }
    ],
    "monthlyTrend": [
      { "year": 2024, "month": 1, "income": 5000, "expense": 1200 }
    ],
    "recentTransactions": [ ... ]
  }
}
```

---

#### `GET /api/transactions/analytics/summary`

**Query params:** `year`, `month`

Returns income/expense/balance totals for that month.

---

#### `GET /api/transactions/analytics/breakdown`

**Query params:** `startDate`, `endDate`, `type` (default: expense)

Returns category-wise totals sorted by amount descending.

---

#### `GET /api/transactions/analytics/trend`

**Query params:** `months` (1–24, default: 12)

Returns monthly income vs expense for the past N months.

---

#### `GET /api/transactions/export/csv`
Same filter params as GET `/transactions`. Returns a CSV file download.

**Response headers:**
```
Content-Type: text/csv
Content-Disposition: attachment; filename="transactions.csv"
```

---

### Category Routes — `/api/categories`

All routes require authentication 🔒.

#### `GET /api/categories`
**Query params:** `type` (expense/income/both) — filters by applicable type.

#### `POST /api/categories`
```json
{ "name": "Gym", "type": "expense", "color": "#8b5cf6", "icon": "🏋️" }
```

#### `PUT /api/categories/:id`
Full update. Cannot rename to an existing category name.

#### `DELETE /api/categories/:id`
Fails with 400 if any transactions reference this category (cascade protection).

---

### User Routes — `/api/users`

All routes require authentication 🔒.

#### `GET /api/users/profile`
Returns the current user's profile data.

#### `PUT /api/users/profile`
```json
{ "name": "Jane Smith", "currency": "EUR", "monthlyBudget": 2000 }
```

#### `PUT /api/users/change-password`
```json
{ "currentPassword": "OldPass1", "newPassword": "NewPass2" }
```

#### `DELETE /api/users/account`
Cascade deletes all transactions and categories, then the user.

---

## Database Schema

### User
```
_id         ObjectId  (PK)
name        String    (2–50 chars)
email       String    (unique, indexed)
password    String    (bcrypt, select: false)
currency    String    (enum: USD/EUR/GBP/INR/JPY/CAD/AUD/SGD)
monthlyBudget Number  (default: 0 = no limit)
refreshToken String   (select: false, nulled on logout)
createdAt   Date
updatedAt   Date
```

**Indexes:** `{ email: 1 }` unique

### Transaction
```
_id                ObjectId  (PK)
user               ObjectId  (ref: User, required)
type               String    (enum: expense|income)
amount             Number    (min: 0.01, 2dp precision)
category           ObjectId  (ref: Category, required)
date               Date      (required)
notes              String    (max: 300)
paymentMethod      String    (enum: cash|card|upi|bank_transfer|crypto|other)
isRecurring        Boolean   (default: false)
recurringInterval  String    (enum: none|daily|weekly|monthly|yearly)
recurringEndDate   Date
parentTransaction  ObjectId  (ref: Transaction, for recurring children)
tags               [String]
createdAt          Date
updatedAt          Date
```

**Indexes:**
- `{ user: 1, date: -1 }` — primary list query
- `{ user: 1, type: 1, date: -1 }` — type-filtered queries
- `{ user: 1, category: 1, date: -1 }` — category filtering
- `{ user: 1, isRecurring: 1 }` — recurring queries

### Category
```
_id        ObjectId  (PK)
user       ObjectId  (ref: User, required)
name       String    (max: 30, unique per user)
type       String    (enum: expense|income|both)
color      String    (hex color, default: #6366f1)
icon       String    (emoji)
isDefault  Boolean   (default: false — prevents accidental deletion)
createdAt  Date
updatedAt  Date
```

**Indexes:**
- `{ user: 1, name: 1 }` unique — prevents duplicate names per user
- `{ user: 1, type: 1 }` — type filtering

---

## Security Model

| Layer | Measure |
|---|---|
| Passwords | bcrypt with salt rounds 12 |
| Access tokens | HS256 JWT, 15-minute expiry |
| Refresh tokens | 7-day expiry, server-side stored, rotated on every use |
| Token reuse | Server compares refresh token — reuse attempt invalidates session |
| Data isolation | All queries scoped to `req.user._id` — users cannot access each other's data |
| Rate limiting | 100 req/15min general; 20 req/15min on auth routes (with skipSuccessfulRequests) |
| Headers | Helmet sets Content-Security-Policy, X-Frame-Options, HSTS, etc. |
| CORS | Explicit allowlist from `CLIENT_URL` env var |
| Body size | express.json limit of 10kb prevents large payload attacks |
| Input validation | express-validator on every route, both type and length checks |
| Category deletion | Protected — cannot delete if transactions exist (referential integrity) |

---

## Feature Checklist

- [x] JWT authentication (access + refresh, rotation)
- [x] User registration with default category seeding
- [x] Password hashing (bcrypt, rounds 12)
- [x] Protected routes (frontend + backend)
- [x] Input validation (client + server)
- [x] Rate limiting (general + auth-specific)
- [x] Security headers (Helmet + CORS)
- [x] Full CRUD: Transactions
- [x] Full CRUD: Categories (with cascade protection)
- [x] Profile management (name, currency, budget)
- [x] Password change
- [x] Account deletion (with cascade)
- [x] Predefined + custom categories with color + icon
- [x] Dashboard with stat cards, 3 chart types
- [x] Monthly budget alerts with visual progress bar
- [x] Filter by type, category, date range, payment method, search
- [x] Sort by date or amount
- [x] Pagination (server-side)
- [x] CSV export (with current filters applied)
- [x] Recurring transaction metadata
- [x] Dark mode (persisted to localStorage, respects OS preference)
- [x] Mobile-responsive layout with slide-in sidebar
- [x] Loading skeletons for transaction list
- [x] Empty states for all data-dependent views
- [x] Toast notifications for all actions
- [x] MongoDB aggregation pipelines for analytics
- [x] Compound indexes for query performance
- [x] Environment variable configuration

---

## Production Deployment Checklist

1. Set `NODE_ENV=production`
2. Use strong, unique values for both JWT secrets (≥ 64 chars)
3. Use MongoDB Atlas or a replica set (not standalone) for production
4. Set `CLIENT_URL` to your actual frontend domain
5. Run behind a reverse proxy (nginx/Caddy) with TLS
6. Add `MONGO_URI` to your secrets manager, not your repo
7. Consider adding a Redis-backed session store for refresh tokens at scale
8. Add structured logging (Winston/Pino) to replace `console.log`
9. Set up a process manager (PM2 or systemd) for the Node process
10. Enable MongoDB index creation before traffic hits (run migrations)
