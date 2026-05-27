const express = require('express');
const router = express.Router();
const productController = require('../controllers/productController');

router.get('/products', productController.listProducts);
router.get('/products/top-sellers', productController.listTopSellers);
router.get('/products/most-viewed', productController.listMostViewed);
router.get('/products/:id', productController.getProductDetail);

module.exports = router;
