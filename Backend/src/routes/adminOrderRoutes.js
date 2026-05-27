const express = require('express');
const adminOrderController = require('../controllers/adminOrderController');
const { authenticateToken, authorizeRoles } = require('../middlewares/authMiddleware');

const router = express.Router();

router.get('/admin/orders', authenticateToken, authorizeRoles('ADMIN'), adminOrderController.listAllOrders);
router.patch('/admin/orders/:id/status', authenticateToken, authorizeRoles('ADMIN'), adminOrderController.updateOrderStatus);

module.exports = router;
