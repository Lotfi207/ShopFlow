const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const { createServer } = require('http');
const { Server } = require('socket.io');
require('dotenv').config({ path: '../../.env' });

const authRoutes = require('./routes/auth.routes');
const productRoutes = require('./routes/product.routes');
const orderRoutes = require('./routes/order.routes');
const vendorRoutes = require('./routes/vendor.routes');
const stripeRoutes = require('./routes/stripe.routes');
const { errorHandler } = require('./middlewares/error.middleware');

const app = express();
const httpServer = createServer(app);

// ── WebSocket (analytics temps réel) ──────────────────────────────────────
const io = new Server(httpServer, {
  cors: {
    origin: process.env.FRONTEND_URL || 'http://localhost:3000',
    methods: ['GET', 'POST']
  }
});

// Rendre io accessible dans toute l'app
app.set('io', io);

io.on('connection', (socket) => {
  console.log(`🔌 Client connecté: ${socket.id}`);

  socket.on('join:dashboard', () => {
    socket.join('dashboard');
    console.log(`📊 Client rejoint dashboard: ${socket.id}`);
  });

  socket.on('disconnect', () => {
    console.log(`❌ Client déconnecté: ${socket.id}`);
  });
});

// ── Middlewares globaux ────────────────────────────────────────────────────
app.use(helmet());
app.use(morgan('dev'));
app.use(cors({
  origin: process.env.FRONTEND_URL || 'http://localhost:3000',
  credentials: true
}));

// ⚠️ Le webhook Stripe doit recevoir le body RAW (avant JSON.parse)
app.use('/api/stripe/webhook', express.raw({ type: 'application/json' }));
app.use(express.json());

// ── Routes ────────────────────────────────────────────────────────────────
app.use('/api/auth', authRoutes);
app.use('/api/products', productRoutes);
app.use('/api/orders', orderRoutes);
app.use('/api/vendors', vendorRoutes);
app.use('/api/stripe', stripeRoutes);

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// ── Gestion centralisée des erreurs ───────────────────────────────────────
app.use(errorHandler);

// ── Démarrage ─────────────────────────────────────────────────────────────
const PORT = process.env.BACKEND_PORT || 4000;
httpServer.listen(PORT, () => {
  console.log(`🚀 ShopFlow API démarré sur http://localhost:${PORT}`);
  console.log(`📡 WebSocket prêt`);
  console.log(`🌍 Environnement: ${process.env.NODE_ENV}`);
});

module.exports = { app, io };
