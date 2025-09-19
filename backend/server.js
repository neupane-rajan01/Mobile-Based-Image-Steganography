const express = require('express');
const connectDB = require('./config/db');
const config = require('./config/config');
const cors = require('cors');
const path = require('path');
require('dotenv').config();

const app = express();

// Connect to MongoDB
connectDB();

// CORS configuration - more permissive for development
app.use(cors({
  origin: ['http://localhost:3000', 'http://localhost:19006', 'http://localhost:19000', 'http://localhost:8081'],
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With']
}));

// Middleware
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Serve static files from uploads directory
app.use('/uploads', express.static(path.join(__dirname, config.upload.uploadDir)));

// Routes
app.use('/api/auth', require('./routes/auth'));
app.use('/api/steganography', require('./routes/steganography'));

// Health check endpoint
app.get('/health', (req, res) => {
  res.json({ status: 'OK', message: 'Steganography server is running' });
});

// Error handling middleware
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ message: 'Something went wrong!' });
});

const PORT = config.server.port;
const HOST = '0.0.0.0'; // Bind to all network interfaces

app.listen(PORT, HOST, () => {
  console.log(`🚀 Steganography server running on ${HOST}:${PORT}`);
  console.log(`📁 Upload directory: ${config.upload.uploadDir}`);
  console.log(`🗄️  Database: ${config.mongodb.uri}`);
  console.log(`🌐 Server accessible at: http://localhost:${PORT}`);
  console.log(`🔒 Health check: http://localhost:${PORT}/health`);
});
