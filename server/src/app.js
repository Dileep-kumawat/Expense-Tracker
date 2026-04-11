const express = require("express");
const cors = require("cors");
const morgan = require("morgan");
const authRouter = require("../routes/auth.route");
const errorMiddleware = require("../middlewares/error.middleware");
const cookieParser = require("cookie-parser");
const transactionRoute = require("../routes/transaction.route");

const app = express();

app.use(express.json());
app.use(cors({
    origin: process.env.FRONTEND_ENDPOINT,
    credentials: true
}));
app.use(morgan("dev"));
app.use(cookieParser());

app.use("/api/auth", authRouter);

app.use("/api/transactions", transactionRoute);

// GET /api/analytics/summary
// GET /api/analytics/category
// GET /api/analytics/monthly


// CHARTS :- 

// 1. Pie Chart
// 👉 Category-wise expenses
// Food: 40%
// Travel: 20%

// 2. Bar Chart
// 👉 Monthly spending
// Jan: 5000
// Feb: 7000

// 3. Line Chart
// 👉 Income vs Expense over time

app.use(errorMiddleware);

module.exports = app;