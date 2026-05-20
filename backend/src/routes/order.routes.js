const { Router } = require('express');
const { createOrder, getMyOrders, getOrder, getAllOrders } = require('../controllers/order.controller');
const { authenticate, requireRole } = require('../middlewares/auth.middleware');

const router = Router();

router.use(authenticate); // toutes les routes commandes nécessitent une connexion

router.post('/', createOrder);
router.get('/my', getMyOrders);
router.get('/admin/all', requireRole('ADMIN'), getAllOrders);
router.get('/:id', getOrder);

module.exports = router;
