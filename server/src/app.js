const express = require("express");
const cors = require("cors");
const morgan = require("morgan");
const authRouter = require("../routes/auth.route");
const errorMiddleware = require("../middlewares/error.middleware");
const cookieParser = require("cookie-parser");

const app = express();

app.use(express.json());
app.use(cors({
    origin: process.env.FRONTEND_ENDPOINT,
    credentials: true
}));
app.use(morgan("dev"));
app.use(cookieParser());

app.use("/api/auth", authRouter);

app.use(errorMiddleware);

module.exports = app;