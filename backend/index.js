
// Load environment variables first
require('dotenv').config();

const express = require('express');
const cors = require('cors');
const cookieParser = require('cookie-parser');
const morgan = require('morgan');

// Database connection
const connectDB = require('./config/database');

// Route imports
const routes = require('./routes');

const app = express();

// Connect to database
connectDB();

// Middleware
app.use(cors({
  origin: process.env.CLIENT_URL || 'http://localhost:3001',
  credentials: true
}));

app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

// Logging
if (process.env.NODE_ENV === 'development') {
  app.use(morgan('dev'));
}

// Routes
app.use('/api/v1', routes);

// Root route
app.get('/', (req, res) => {
  res.json({
    success: true,
    message: 'AI Ideation Platform API is running',
    version: '1.0.0',
    endpoints: {
      auth: '/api/v1/auth',
      users: '/api/v1/users',
      ai: '/api/v1/ai'
    }
  });
});

// Error handling middleware
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({
    success: false,
    message: 'Something went wrong!',
    error: process.env.NODE_ENV === 'development' ? err.message : 'Internal server error'
  });
});

// 404 handler
app.use('*', (req, res) => {
  res.status(404).json({
    success: false,
    message: 'Route not found'
  });
});

const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
  console.log(`Server running in ${process.env.NODE_ENV} mode on port ${PORT}`);
  console.log(`Gemini API Key configured: ${process.env.GEMINI_API_KEY ? 'Yes' : 'No'}`);
});

module.exports = app;




















// // Backend entry point
// const express = require('express');
// const dotenv = require('dotenv');
// const morgan = require('morgan');
// const cookieParser = require('cookie-parser');
// const cors = require('cors');
// const config = require('./config/env');
// const connectDB = require('./config/database');
// const errorHandler = require('./middleware/errorHandler');
// const routes = require('./routes');
//
// // Initialize express app
// const app = express();
//
// // Connect to database
// connectDB();
//
// // Body parser
// app.use(express.json());
//
// // Cookie parser
// app.use(cookieParser());
//
// // Enable CORS
// app.use(cors());
//
// // Dev logging middleware
// if (config.NODE_ENV === 'development') {
//   app.use(morgan('dev'));
// }
//
// // Mount routes
// app.use('/', routes);
//
// // Error handler middleware
// app.use(errorHandler);
//
// const PORT = config.PORT;
//
// const server = app.listen(PORT, () => {
//   console.log(`Server running in ${config.NODE_ENV} mode on port ${PORT}`);
// });
//
// // Handle unhandled promise rejections
// process.on('unhandledRejection', (err, promise) => {
//   console.log(`Error: ${err.message}`);
//   // Close server & exit process
//   server.close(() => process.exit(1));
// });