const { Router } = require('express');
const { createCheckoutSession, handleWebhook, getDashboardStats } = require('../controllers/stripe.controller');
const { authenticate, requireRole } = require('../middlewares/auth.middleware');

const router = Router();

// Webhook Stripe — body RAW géré dans index.js, PAS de authenticate ici
router.post('/webhook', handleWebhook);

// Routes protégées
router.post('/create-checkout-session', authenticate, createCheckoutSession);
router.get('/dashboard-stats', authenticate, requireRole('ADMIN', 'VENDOR'), getDashboardStats);

module.exports = router;
