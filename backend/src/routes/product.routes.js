const { Router } = require('express');
const {
  getProducts, getProduct, createProduct, updateProduct, deleteProduct
} = require('../controllers/product.controller');
const { authenticate, requireRole } = require('../middlewares/auth.middleware');

const router = Router();

// Routes publiques
router.get('/', getProducts);
router.get('/:slug', getProduct);

// Routes protégées (vendeurs uniquement)
router.post('/', authenticate, requireRole('VENDOR', 'ADMIN'), createProduct);
router.put('/:id', authenticate, requireRole('VENDOR', 'ADMIN'), updateProduct);
router.delete('/:id', authenticate, requireRole('VENDOR', 'ADMIN'), deleteProduct);

module.exports = router;
