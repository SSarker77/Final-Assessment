const express = require('express');
const router = express.Router();

const ProductController = require('../controller/ProductController');

// Homepage with search and filters
router.get('/', ProductController.home);

// Category page (browse products by category)
router.get('/category/:slug', ProductController.categoryProducts);

// Product detail page (supports both slug and id)
router.get('/product/:identifier', ProductController.productDetails);

module.exports = router;