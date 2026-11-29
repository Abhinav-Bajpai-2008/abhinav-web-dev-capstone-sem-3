require('dotenv').config();

const cors = require('cors');
const cookieParser = require('cookie-parser');
const express = require('express');
const connectDB = require('./config/db');

const authRoutes = require('./routes/authRoutes');
const planRoutes = require('./routes/planRoutes');
const subscriptionRoutes = require('./routes/subscriptionRoutes');
const deliveryRoutes = require('./routes/deliveryRoutes');
const billingRoutes = require('./routes/billingRoutes');
const adminRoutes = require('./routes/adminRoutes');

const app = express();

const allowedOrigins = (process.env.CLIENT_URL || 'http://localhost:5173')
  .split(',')
  .map((origin) => origin.trim())
  .filter(Boolean);

app.use(cors({
  origin(origin, callback) {
    if (!origin || allowedOrigins.includes(origin)) {
      return callback(null, true);
    }
    const corsError = new Error(`Origin not allowed by CORS: ${origin}`);
    corsError.statusCode = 403;
    return callback(corsError);
  },
  credentials: true,
}));
app.use(express.json());
app.use(cookieParser());

app.get('/api/health', (req, res) => res.json({ status: 'ok' }));
app.use('/api/auth', authRoutes);
app.use('/api/plans', planRoutes);
app.use('/api/subscriptions', subscriptionRoutes);
app.use('/api/deliveries', deliveryRoutes);
app.use('/api/billing', billingRoutes);
app.use('/api/admin', adminRoutes);

// Keep unknown routes and application errors in one predictable response shape.
app.use((req, res, next) => {
  const error = new Error(`Route not found: ${req.method} ${req.originalUrl}`);
  error.statusCode = 404;
  next(error);
});

app.use((error, req, res, next) => {
  if (res.headersSent) return next(error);
  const statusCode = error.statusCode
    || error.status
    || (error.code === 11000 ? 409 : null)
    || (error.name === 'ValidationError' || error.name === 'CastError' ? 400 : 500);
  if (statusCode >= 500) console.error(error);
  return res.status(statusCode).json({
    message: statusCode >= 500 ? 'Internal server error' : error.message,
  });
});

if (require.main === module) {
  const port = Number(process.env.PORT) || 5000;

  connectDB()
    .then(() => {
      app.listen(port, () => console.log(`SpideyDabba API listening on port ${port}`));
    })
    .catch((error) => {
      console.error('Unable to start SpideyDabba API:', error);
      process.exitCode = 1;
    });
}

module.exports = app;
