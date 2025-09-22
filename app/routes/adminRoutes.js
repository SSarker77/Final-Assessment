const express = require('express');
const router = express.Router();

const AdminController = require('../controller/AdminController');
const ProductController = require('../controller/ProductController');
const { upload, handleMulterError } = require('../middleware/upload');

// Admin Dashboard
router.get('/', AdminController.dashboard);

// Category Routes
router.get('/categories', ProductController.listCategories);
router.get('/categories/create', ProductController.createCategoryForm);
router.post('/categories', ProductController.storeCategory);
router.get('/categories/:id/edit', ProductController.editCategoryForm);
router.put('/categories/:id', ProductController.updateCategory);
router.delete('/categories/:id', ProductController.deleteCategory);

// Product Routes
router.get('/products', ProductController.listProducts);
router.get('/products/create', ProductController.createProductForm);
router.post('/products', upload.single('image'), handleMulterError, ProductController.storeProduct);
router.get('/products/:id/edit', ProductController.editProductForm);
router.put('/products/:id', upload.single('image'), handleMulterError, ProductController.updateProduct);
router.delete('/products/:id', ProductController.deleteProduct);

module.exports = router;