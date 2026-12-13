const express = require('express');
const authRoutes = require('./Routes/auth.route.js');
const interviewRoutes = require('./Routes/interview.route.js');
const cookieParser = require('cookie-parser');
const cors = require('cors');
const app = express();

const allowedOrigins = (process.env.CORS_ORIGINS || "http://localhost:5173,https://prepwise-ai-zjlx.onrender.com")
  .split(',')
  .map((origin) => origin.trim())
  .filter(Boolean);

app.use(
  cors({
    origin: function (origin, callback) {
      if (!origin || allowedOrigins.includes(origin)) {
        callback(null, true);
      } else {
        callback(new Error("Not allowed by CORS"));
      }
    },
    credentials: true,
  })
);

app.use(express.json());
app.use(cookieParser());

app.get('/health', (req, res) => {
  res.status(200).json({
    success: true,
    message: "Backend deploy successfully",
    environment: process.env.NODE_ENV
  });
});

app.use('/api/auth', authRoutes);
app.use('/api/interview', interviewRoutes);

module.exports = app;
