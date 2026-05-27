const express = require('express');
const orderController = require('../controllers/orderController');
const { authenticateToken, authorizeRoles } = require('../middlewares/authMiddleware');

const router = express.Router();

router.post('/orders', authenticateToken, authorizeRoles('USER', 'ADMIN'), orderController.createOrder);
router.get('/orders', authenticateToken, authorizeRoles('USER', 'ADMIN'), orderController.listOrders);
router.get('/orders/:id', authenticateToken, authorizeRoles('USER', 'ADMIN'), orderController.getOrderDetail);
router.post('/orders/:id/cancel', authenticateToken, authorizeRoles('USER', 'ADMIN'), orderController.cancelOrder);

module.exports = router;
