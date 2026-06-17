const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const rateLimit = require('express-rate-limit');
const path = require('path');
const fs = require('fs');
const errorHandler = require('./middleware/errorHandler');
require('dotenv').config();

const app = express();

const normalizeOrigin = (origin) => String(origin || '').trim().replace(/\/$/, '');
const isDevelopmentEnv = process.env.NODE_ENV === 'development';
const allowedOriginsFromEnv = ['SITE_URL', 'CLIENT_URL']
  .map((key) => normalizeOrigin(process.env[key]))
  .filter(Boolean);

const isAllowedDevOrigin = (origin) => /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/i.test(normalizeOrigin(origin));

const corsOriginValidator = (origin, callback) => {
  if (!origin) return callback(null, true);
  const normalized = normalizeOrigin(origin);
  if (allowedOriginsFromEnv.includes(normalized)) return callback(null, true);
  if (isDevelopmentEnv && isAllowedDevOrigin(normalized)) return callback(null, true);
  return callback(new Error('Not allowed by CORS'), false);
};

// Güvenlik ve Middleware
app.use(helmet({ contentSecurityPolicy: false, crossOriginEmbedderPolicy: false }));
app.use(cors({ origin: corsOriginValidator, credentials: true }));
app.use(morgan('dev'));

app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ extended: true, limit: '50mb' }));

// Rate Limiting
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 dakika
  max: 1000 // IP başına limit
});
app.use(limiter);

// Veritabanı Bağlantısı
mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/ecommerce-platform', {
  useNewUrlParser: true,
  useUnifiedTopology: true
});

// Static asset delivery (React build)
const buildPath = path.join(__dirname, 'client', 'build');
if (fs.existsSync(buildPath)) {
  app.use(express.static(buildPath, { index: false }));
  console.log('✅ React build sunuluyor: ' + buildPath);
}

function isAssetRequest(requestPath = '') {
  const cleanPath = String(requestPath || '').split('?')[0];
  return cleanPath.startsWith('/static/') || path.extname(cleanPath) !== '';
}

// API Routes
const { router: paymentsRouter, stripeWebhook } = require('./routes/payments');

// Stripe webhook raw body (JSON parser'dan önce mount edilmeli)
app.use('/api/payments/stripe/webhook', express.raw({ type: 'application/json' }), stripeWebhook);

app.use('/api/auth', require('./routes/auth'));
app.use('/api/products', require('./routes/products'));
app.use('/api/orders', require('./routes/orders'));
app.use('/api/users', require('./routes/users'));
app.use('/api/admin', require('./routes/admin'));
app.use('/api/analytics', require('./routes/analytics'));
app.use('/api/marketing', require('./routes/marketing'));
app.use('/api/integrations', require('./routes/integrations'));
app.use('/api/seo', require('./routes/seo'));
app.use('/api/shipping', require('./routes/shipping'));
app.use('/api/payments', paymentsRouter);
app.use('/api/reviews', require('./routes/reviews'));
app.use('/api/posts', require('./routes/posts'));
app.use('/api/exports', require('./routes/exports'));

// Health check
app.get('/health', (req, res) => {
  res.json({
    status: 'OK',
    uptime: process.uptime(),
    memory: process.memoryUsage(),
    environment: process.env.NODE_ENV || 'development'
  });
});

// Ana route
app.get('/', (req, res) => {
  const indexPath = path.join(buildPath, 'index.html');
  if (fs.existsSync(indexPath)) {
    res.setHeader('Cache-Control', 'no-store');
    return res.sendFile(indexPath);
  }

  res.json({
    message: '🚀 E-Ticaret Platformu API Çalışıyor!',
    version: '1.0.0',
    timestamp: new Date().toISOString(),
    endpoints: {
      auth: '/api/auth',
      products: '/api/products',
      orders: '/api/orders',
      users: '/api/users',
      admin: '/api/admin',
      analytics: '/api/analytics',
      marketing: '/api/marketing',
      integrations: '/api/integrations',
      seo: '/api/seo',
      shipping: '/api/shipping',
      payments: '/api/payments',
      reviews: '/api/reviews',
      posts: '/api/posts',
      exports: '/api/exports'
    }
  });
});

// SPA catch-all route
app.get('*', (req, res) => {
  if (req.originalUrl.startsWith('/api') || req.originalUrl.startsWith('/health')) {
    return res.status(404).json({ message: 'Endpoint bulunamadı' });
  }
  if (isAssetRequest(req.path)) {
    return res.status(404).json({ message: 'Static asset bulunamadı' });
  }

  const indexPath = path.join(buildPath, 'index.html');
  if (fs.existsSync(indexPath)) {
    res.setHeader('Cache-Control', 'no-store');
    return res.sendFile(indexPath);
  }

  res.status(404).json({ message: 'Sayfa bulunamadı' });
});

// Error Handler (Route'lardan sonra olmalı)
app.use(errorHandler);

// Socket.IO için Canlı Destek
const http = require('http');
const socketIo = require('socket.io');
const server = http.createServer(app);
const io = socketIo(server, {
  cors: {
    origin: corsOriginValidator,
    methods: ["GET", "POST"],
    credentials: true
  }
});

// Canlı Destek Socket Bağlantıları
const socketHelpers = require('./utils/socketManager')(io);
global.socketHelpers = socketHelpers;

const PORT = process.env.PORT || 5000;
server.listen(PORT, () => {
  console.log(`🚀 E-ticaret Platformu ${PORT} portunda çalışıyor`);
}); 
