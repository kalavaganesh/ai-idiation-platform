// const express = require('express');
// const http = require('http');
// const socketIo = require('socket.io');
// const cors = require('cors');
// const morgan = require('morgan');
// const connectDB = require('./config/database');
// const errorHandler = require('./middleware/errorHandler');
// const { protect, socketAuth } = require('./middleware/auth');
//
// // Route imports
// const authRoutes = require('./routes/authRoutes');
// const projectRoutes = require('./routes/projectRoutes');
// const whiteboardRoutes = require('./routes/whiteboardRoutes');
// const userRoutes = require('./routes/userRoutes');
//
// // Socket setup import
// const { setupSocketEvents } = require('./socket/socketEvents');
//
// const app = express();
// const server = http.createServer(app);
//
// // CORS configuration
// const corsOptions = {
//   origin: ['http://localhost:3000', 'http://127.0.0.1:3000'],
//   credentials: true,
//   methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
//   allowedHeaders: ['Content-Type', 'Authorization']
// };
//
// app.use(cors(corsOptions));
//
// // Socket.IO setup with CORS
// const io = socketIo(server, {
//   cors: corsOptions,
//   transports: ['websocket', 'polling']
// });
//
// // Connect to database
// connectDB();
//
// // Middleware
// app.use(express.json({ limit: '50mb' }));
// app.use(express.urlencoded({ extended: true, limit: '50mb' }));
// app.use(morgan('combined'));
//
// // Health check route
// app.get('/health', (req, res) => {
//   res.json({
//     status: 'OK',
//     message: 'AI Ideation Platform API is running',
//     timestamp: new Date().toISOString()
//   });
// });
//
// // API Routes
// app.use('/api/auth', authRoutes);
// app.use('/api/projects', projectRoutes);
// app.use('/api/projects/:projectId/whiteboards', whiteboardRoutes);
// app.use('/api/users', userRoutes);
//
// // Socket authentication middleware
// io.use(socketAuth);
//
// // Socket event handlers
// setupSocketEvents(io);
//
// // Error handling middleware (should be last)
// app.use(errorHandler);
//
// // Handle 404
// app.use('*', (req, res) => {
//   res.status(404).json({
//     success: false,
//     message: 'Route not found'
//   });
// });
//
// const PORT = process.env.PORT || 5000;
//
// server.listen(PORT, () => {
//   console.log(`🚀 Server running on port ${PORT}`);
//   console.log(`📊 Health check: http://localhost:${PORT}/health`);
// });
//
// // Graceful shutdown
// process.on('SIGTERM', () => {
//   console.log('SIGTERM received. Shutting down gracefully...');
//   server.close(() => {
//     console.log('Process terminated');
//   });
// });
//
// process.on('unhandledRejection', (err, promise) => {
//   console.log(`Error: ${err.message}`);
//   server.close(() => {
//     process.exit(1);
//   });
// });









// Load environment variables first
require('dotenv').config();

const express = require('express');
const http = require('http');
const cors = require('cors');
const cookieParser = require('cookie-parser');
const morgan = require('morgan');

// Database connection
const connectDB = require('./config/database');

// Route imports
const routes = require('./routes');

// Socket.IO setup
const setupSocketIO = require('./socket');

const app = express();
const server = http.createServer(app);

// Initialize Socket.IO
const io = setupSocketIO(server);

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

// Make io accessible to routes
app.use((req, res, next) => {
  req.io = io;
  next();
});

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
      ai: '/api/v1/ai',
      projects: '/api/v1/projects',
      tasks: '/api/v1/tasks',
      chats: '/api/v1/chats'
    },
    socketEnabled: true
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

server.listen(PORT, () => {
  console.log(`Server running in ${process.env.NODE_ENV} mode on port ${PORT}`);
  console.log(`Gemini API Key configured: ${process.env.GEMINI_API_KEY ? 'Yes' : 'No'}`);
  console.log(`Socket.IO initialized and running`);
});

module.exports = { app, server, io };

