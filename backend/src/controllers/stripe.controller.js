const stripe = require('stripe')(process.env.STRIPE_SECRET_KEY);
const { PrismaClient } = require('@prisma/client');
const { catchAsync } = require('../middlewares/error.middleware');

const prisma = new PrismaClient();

/**
 * POST /api/stripe/create-checkout-session
 * Crée une session de paiement Stripe Checkout
 * Redirige vers la page de paiement Stripe hébergée
 */
const createCheckoutSession = catchAsync(async (req, res) => {
  const { orderId } = req.body;

  if (!orderId) return res.status(400).json({ error: 'orderId requis' });

  // Récupérer la commande avec ses articles
  const order = await prisma.order.findFirst({
    where: { id: orderId, userId: req.user.id, status: 'PENDING' },
    include: { items: { include: { product: true } } }
  });

  if (!order) return res.status(404).json({ error: 'Commande introuvable ou déjà payée' });

  // Construire les line_items Stripe depuis les articles de commande
  const lineItems = order.items.map(item => ({
    price_data: {
      currency: 'eur',
      product_data: {
        name: item.product.name,
        description: item.product.description?.substring(0, 200),
        ...(item.product.imageUrl && { images: [item.product.imageUrl] })
      },
      unit_amount: item.unitPrice // déjà en centimes
    },
    quantity: item.quantity
  }));

  // Créer la session Stripe Checkout
  const session = await stripe.checkout.sessions.create({
    payment_method_types: ['card'],
    mode: 'payment',
    line_items: lineItems,
    success_url: `${process.env.FRONTEND_URL}/orders/${orderId}?payment=success`,
    cancel_url: `${process.env.FRONTEND_URL}/cart?payment=cancelled`,
    metadata: {
      orderId: order.id,
      userId: req.user.id
    },
    // Pré-remplir l'email si possible
    customer_email: req.user.email
  });

  // Sauvegarder l'ID de session Stripe dans la commande
  await prisma.order.update({
    where: { id: orderId },
    data: { stripeSessionId: session.id }
  });

  res.json({
    sessionId: session.id,
    url: session.url // URL vers laquelle rediriger l'utilisateur
  });
});

/**
 * POST /api/stripe/webhook
 * Reçoit les événements Stripe (paiement confirmé, remboursement, etc.)
 * ⚠️ Utilise le body RAW — configuré dans index.js avant express.json()
 */
const handleWebhook = async (req, res) => {
  const sig = req.headers['stripe-signature'];

  let event;
  try {
    event = stripe.webhooks.constructEvent(
      req.body,
      sig,
      process.env.STRIPE_WEBHOOK_SECRET
    );
  } catch (err) {
    console.error('❌ Webhook signature invalide:', err.message);
    return res.status(400).json({ error: `Webhook error: ${err.message}` });
  }

  const io = req.app.get('io');

  // Traiter les événements Stripe
  switch (event.type) {
    case 'checkout.session.completed': {
      const session = event.data.object;
      const { orderId } = session.metadata;

      // Marquer la commande comme payée
      const order = await prisma.order.update({
        where: { id: orderId },
        data: {
          status: 'PAID',
          stripePaymentId: session.payment_intent
        },
        include: { items: true }
      });

      // Décrémenter le stock des produits
      for (const item of order.items) {
        await prisma.product.update({
          where: { id: item.productId },
          data: { stock: { decrement: item.quantity } }
        });
      }

      // Émettre en temps réel vers le dashboard
      io.to('dashboard').emit('order:paid', {
        orderId,
        amount: session.amount_total,
        timestamp: new Date().toISOString()
      });

      console.log(`✅ Commande ${orderId} payée (${session.amount_total / 100}€)`);
      break;
    }

    case 'payment_intent.payment_failed': {
      const paymentIntent = event.data.object;
      console.log(`❌ Paiement échoué: ${paymentIntent.id}`);
      break;
    }

    case 'charge.refunded': {
      const charge = event.data.object;
      // Trouver la commande liée et la marquer comme remboursée
      if (charge.metadata?.orderId) {
        await prisma.order.update({
          where: { id: charge.metadata.orderId },
          data: { status: 'REFUNDED' }
        });
      }
      break;
    }

    default:
      console.log(`ℹ️ Événement Stripe non géré: ${event.type}`);
  }

  // Toujours répondre 200 rapidement à Stripe
  res.json({ received: true });
};

/**
 * GET /api/stripe/dashboard-stats
 * Statistiques de vente pour le dashboard analytics
 */
const getDashboardStats = catchAsync(async (req, res) => {
  const now = new Date();
  const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
  const startOfLastMonth = new Date(now.getFullYear(), now.getMonth() - 1, 1);

  const [
    totalRevenue,
    monthRevenue,
    lastMonthRevenue,
    totalOrders,
    monthOrders,
    recentOrders
  ] = await Promise.all([
    // CA total
    prisma.order.aggregate({
      where: { status: 'PAID' },
      _sum: { totalAmount: true }
    }),
    // CA ce mois
    prisma.order.aggregate({
      where: { status: 'PAID', createdAt: { gte: startOfMonth } },
      _sum: { totalAmount: true }
    }),
    // CA mois dernier
    prisma.order.aggregate({
      where: { status: 'PAID', createdAt: { gte: startOfLastMonth, lt: startOfMonth } },
      _sum: { totalAmount: true }
    }),
    // Commandes totales
    prisma.order.count({ where: { status: 'PAID' } }),
    // Commandes ce mois
    prisma.order.count({ where: { status: 'PAID', createdAt: { gte: startOfMonth } } }),
    // 5 dernières commandes
    prisma.order.findMany({
      where: { status: 'PAID' },
      take: 5,
      orderBy: { createdAt: 'desc' },
      include: { user: { select: { name: true } } }
    })
  ]);

  const currentMonth = monthRevenue._sum.totalAmount || 0;
  const prevMonth = lastMonthRevenue._sum.totalAmount || 1;
  const growth = ((currentMonth - prevMonth) / prevMonth * 100).toFixed(1);

  res.json({
    totalRevenue: totalRevenue._sum.totalAmount || 0,
    monthRevenue: currentMonth,
    revenueGrowth: parseFloat(growth),
    totalOrders,
    monthOrders,
    recentOrders
  });
});

module.exports = { createCheckoutSession, handleWebhook, getDashboardStats };
