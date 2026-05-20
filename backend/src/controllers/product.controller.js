const { z } = require('zod');
const { PrismaClient } = require('@prisma/client');
const { catchAsync } = require('../middlewares/error.middleware');

const prisma = new PrismaClient();

// ── Schémas de validation ─────────────────────────────────────────────────

const createProductSchema = z.object({
  name: z.string().min(3),
  description: z.string().min(10),
  price: z.number().int().positive(), // en centimes
  stock: z.number().int().min(0).default(0),
  categoryId: z.string().optional(),
  imageUrl: z.string().url().optional()
});

// ── Controllers ───────────────────────────────────────────────────────────

/**
 * GET /api/products
 * Liste paginée avec filtres (recherche, catégorie, vendeur)
 */
const getProducts = catchAsync(async (req, res) => {
  const {
    page = '1',
    limit = '12',
    search = '',
    categoryId,
    vendorId,
    minPrice,
    maxPrice,
    sortBy = 'createdAt',
    order = 'desc'
  } = req.query;

  const skip = (parseInt(page) - 1) * parseInt(limit);

  const where = {
    isActive: true,
    ...(search && {
      OR: [
        { name: { contains: search, mode: 'insensitive' } },
        { description: { contains: search, mode: 'insensitive' } }
      ]
    }),
    ...(categoryId && { categoryId }),
    ...(vendorId && { vendorId }),
    ...(minPrice || maxPrice) && {
      price: {
        ...(minPrice && { gte: parseInt(minPrice) }),
        ...(maxPrice && { lte: parseInt(maxPrice) })
      }
    }
  };

  const [products, total] = await Promise.all([
    prisma.product.findMany({
      where,
      skip,
      take: parseInt(limit),
      orderBy: { [sortBy]: order },
      include: {
        vendor: { select: { shopName: true, isVerified: true } },
        category: { select: { name: true, slug: true } }
      }
    }),
    prisma.product.count({ where })
  ]);

  res.json({
    products,
    pagination: {
      page: parseInt(page),
      limit: parseInt(limit),
      total,
      pages: Math.ceil(total / parseInt(limit))
    }
  });
});

/**
 * GET /api/products/:slug
 * Détail d'un produit par son slug
 */
const getProduct = catchAsync(async (req, res) => {
  const product = await prisma.product.findUnique({
    where: { slug: req.params.slug, isActive: true },
    include: {
      vendor: { select: { shopName: true, logoUrl: true, isVerified: true } },
      category: true
    }
  });

  if (!product) {
    return res.status(404).json({ error: 'Produit introuvable' });
  }

  res.json({ product });
});

/**
 * POST /api/products
 * Création d'un produit (VENDOR uniquement)
 */
const createProduct = catchAsync(async (req, res) => {
  const data = createProductSchema.parse(req.body);

  // Récupérer le profil vendeur de l'utilisateur connecté
  const vendor = await prisma.vendor.findUnique({ where: { userId: req.user.id } });
  if (!vendor) {
    return res.status(403).json({ error: 'Tu dois être vendeur pour créer un produit' });
  }

  // Générer un slug unique à partir du nom
  const baseSlug = data.name
    .toLowerCase()
    .normalize('NFD').replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');

  const slug = `${baseSlug}-${Date.now()}`;

  const product = await prisma.product.create({
    data: { ...data, vendorId: vendor.id, slug },
    include: { vendor: true, category: true }
  });

  // Notifier le dashboard en temps réel
  const io = req.app.get('io');
  io.to('dashboard').emit('product:created', {
    productId: product.id,
    name: product.name,
    vendorName: vendor.shopName,
    timestamp: new Date().toISOString()
  });

  res.status(201).json({ message: 'Produit créé', product });
});

/**
 * PUT /api/products/:id
 * Mise à jour d'un produit (le vendeur propriétaire uniquement)
 */
const updateProduct = catchAsync(async (req, res) => {
  const vendor = await prisma.vendor.findUnique({ where: { userId: req.user.id } });
  if (!vendor) return res.status(403).json({ error: 'Accès refusé' });

  const product = await prisma.product.findFirst({
    where: { id: req.params.id, vendorId: vendor.id }
  });
  if (!product) return res.status(404).json({ error: 'Produit introuvable ou accès refusé' });

  const data = createProductSchema.partial().parse(req.body);
  const updated = await prisma.product.update({
    where: { id: req.params.id },
    data,
    include: { vendor: true, category: true }
  });

  res.json({ message: 'Produit mis à jour', product: updated });
});

/**
 * DELETE /api/products/:id
 * Soft delete (isActive = false)
 */
const deleteProduct = catchAsync(async (req, res) => {
  const vendor = await prisma.vendor.findUnique({ where: { userId: req.user.id } });
  if (!vendor) return res.status(403).json({ error: 'Accès refusé' });

  const product = await prisma.product.findFirst({
    where: { id: req.params.id, vendorId: vendor.id }
  });
  if (!product) return res.status(404).json({ error: 'Produit introuvable' });

  await prisma.product.update({
    where: { id: req.params.id },
    data: { isActive: false }
  });

  res.json({ message: 'Produit supprimé' });
});

module.exports = { getProducts, getProduct, createProduct, updateProduct, deleteProduct };
