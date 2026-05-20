const { z } = require('zod');
const { PrismaClient } = require('@prisma/client');
const { catchAsync } = require('../middlewares/error.middleware');

const prisma = new PrismaClient();

const createOrderSchema = z.object({
  items: z.array(z.object({
    productId: z.string(),
    quantity: z.number().int().positive()
  })).min(1),
  shippingAddress: z.object({
    line1: z.string(),
    city: z.string(),
    postalCode: z.string(),
    country: z.string().default('FR')
  })
});

/**
 * POST /api/orders
 * Crée une commande et retourne l'ID Stripe session pour paiement
 */
const createOrder = catchAsync(async (req, res) => {
  const data = createOrderSchema.parse(req.body);

  // Récupérer les produits et vérifier le stock
  const productIds = data.items.map(i => i.productId);
  const products = await prisma.product.findMany({
    where: { id: { in: productIds }, isActive: true }
  });

  if (products.length !== productIds.length) {
    return res.status(400).json({ error: 'Un ou plusieurs produits sont indisponibles' });
  }

  // Vérifier les stocks et calculer le total
  const orderItems = [];
  let totalAmount = 0;

  for (const item of data.items) {
    const product = products.find(p => p.id === item.productId);
    if (product.stock < item.quantity) {
      return res.status(400).json({
        error: `Stock insuffisant pour "${product.name}" (${product.stock} disponibles)`
      });
    }
    totalAmount += product.price * item.quantity;
    orderItems.push({ productId: product.id, quantity: item.quantity, unitPrice: product.price });
  }

  // Créer la commande en base
  const order = await prisma.order.create({
    data: {
      userId: req.user.id,
      totalAmount,
      shippingAddress: data.shippingAddress,
      status: 'PENDING',
      items: { create: orderItems }
    },
    include: { items: { include: { product: true } } }
  });

  // Notifier le dashboard analytics en temps réel
  const io = req.app.get('io');
  io.to('dashboard').emit('order:new', {
    orderId: order.id,
    amount: totalAmount,
    userId: req.user.id,
    timestamp: new Date().toISOString()
  });

  res.status(201).json({ order, message: 'Commande créée — procède au paiement' });
});

/**
 * GET /api/orders
 * Liste les commandes de l'utilisateur connecté
 */
const getMyOrders = catchAsync(async (req, res) => {
  const orders = await prisma.order.findMany({
    where: { userId: req.user.id },
    orderBy: { createdAt: 'desc' },
    include: {
      items: {
        include: { product: { select: { name: true, imageUrl: true, slug: true } } }
      }
    }
  });

  res.json({ orders });
});

/**
 * GET /api/orders/:id
 * Détail d'une commande (propriétaire ou admin)
 */
const getOrder = catchAsync(async (req, res) => {
  const where = { id: req.params.id };
  if (req.user.role !== 'ADMIN') where.userId = req.user.id;

  const order = await prisma.order.findFirst({
    where,
    include: { items: { include: { product: true } }, user: { select: { name: true, email: true } } }
  });

  if (!order) return res.status(404).json({ error: 'Commande introuvable' });
  res.json({ order });
});

/**
 * GET /api/orders/admin/all
 * Toutes les commandes (ADMIN uniquement)
 */
const getAllOrders = catchAsync(async (req, res) => {
  const { page = '1', status } = req.query;
  const skip = (parseInt(page) - 1) * 20;

  const where = status ? { status } : {};

  const [orders, total] = await Promise.all([
    prisma.order.findMany({
      where,
      skip,
      take: 20,
      orderBy: { createdAt: 'desc' },
      include: {
        user: { select: { name: true, email: true } },
        items: { include: { product: { select: { name: true } } } }
      }
    }),
    prisma.order.count({ where })
  ]);

  res.json({ orders, total, pages: Math.ceil(total / 20) });
});

module.exports = { createOrder, getMyOrders, getOrder, getAllOrders };
