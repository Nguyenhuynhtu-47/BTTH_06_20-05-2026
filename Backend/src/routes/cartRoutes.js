const express = require('express');
const cartController = require('../controllers/cartController');
const { authenticateToken, authorizeRoles } = require('../middlewares/authMiddleware');

const router = express.Router();

router.get('/cart', authenticateToken, authorizeRoles('USER', 'ADMIN'), cartController.getCart);
router.post('/cart/items', authenticateToken, authorizeRoles('USER', 'ADMIN'), cartController.addItem);
router.patch('/cart/items/:itemId', authenticateToken, authorizeRoles('USER', 'ADMIN'), cartController.updateItem);
router.delete('/cart/items/:itemId', authenticateToken, authorizeRoles('USER', 'ADMIN'), cartController.removeItem);
router.delete('/cart/clear', authenticateToken, authorizeRoles('USER', 'ADMIN'), cartController.clearCart);

module.exports = router;
