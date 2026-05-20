const { Router } = require('express');
const { PrismaClient } = require('@prisma/client');
const { authenticate, requireRole } = require('../middlewares/auth.middleware');
const { catchAsync } = require('../middlewares/error.middleware');

const router = Router();
const prisma = new PrismaClient();

// GET /api/vendors — liste des vendeurs vérifiés
router.get('/', catchAsync(async (req, res) => {
  const vendors = await prisma.vendor.findMany({
    where: { isVerified: true },
    include: {
      _count: { select: { products: true } }
    }
  });
  res.json({ vendors });
}));

// GET /api/vendors/:id/products — produits d'un vendeur
router.get('/:id/products', catchAsync(async (req, res) => {
  const products = await prisma.product.findMany({
    where: { vendorId: req.params.id, isActive: true },
    include: { category: true }
  });
  res.json({ products });
}));

// PUT /api/vendors/profile — mettre à jour son profil vendeur
router.put('/profile', authenticate, requireRole('VENDOR', 'ADMIN'), catchAsync(async (req, res) => {
  const { shopName, description, logoUrl } = req.body;
  const vendor = await prisma.vendor.update({
    where: { userId: req.user.id },
    data: { shopName, description, logoUrl }
  });
  res.json({ vendor });
}));

module.exports = router;
