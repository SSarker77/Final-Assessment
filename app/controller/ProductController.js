const Product = require('../model/Product');
const Category = require('../model/Category');
const { productValidation, categoryValidation } = require('../helper/validation');
const path = require('path');
const fs = require('fs').promises;

const ProductController = {
    // Category Management Methods
    
    listCategories: async (req, res) => {
        try {
            const categories = await Category.find().sort({ createdAt: -1 });
            res.render('admin/categories', {
                title: 'Category Management',
                categories,
                messages: req.flash()
            });
        } catch (error) {
            console.error('Categories list error:', error);
            req.flash('error', 'Failed to load categories');
            res.redirect('/admin');
        }
    },

    createCategoryForm: (req, res) => {
        res.render('admin/categoryForm', {
            title: 'Add New Category',
            category: {},
            errors: {},
            messages: req.flash()
        });
    },

    storeCategory: async (req, res) => {
        try {
            const { error } = categoryValidation.create.validate(req.body);
            if (error) {
                const errors = {};
                error.details.forEach(detail => {
                    errors[detail.path[0]] = detail.message;
                });
                
                return res.render('admin/categoryForm', {
                    title: 'Add New Category',
                    category: req.body,
                    errors,
                    messages: req.flash()
                });
            }

            const existingCategory = await Category.findOne({ 
                name: { $regex: new RegExp(`^${req.body.name}$`, 'i') }
            });

            if (existingCategory) {
                return res.render('admin/categoryForm', {
                    title: 'Add New Category',
                    category: req.body,
                    errors: { name: 'Category with this name already exists' },
                    messages: req.flash()
                });
            }

            const category = new Category(req.body);
            await category.save();

            req.flash('success', 'Category created successfully');
            res.redirect('/admin/categories');
        } catch (error) {
            console.error('Category store error:', error);
            req.flash('error', 'Failed to create category');
            res.render('admin/categoryForm', {
                title: 'Add New Category',
                category: req.body,
                errors: {},
                messages: req.flash()
            });
        }
    },

    editCategoryForm: async (req, res) => {
        try {
            const category = await Category.findById(req.params.id);
            
            if (!category) {
                req.flash('error', 'Category not found');
                return res.redirect('/admin/categories');
            }

            res.render('admin/categoryForm', {
                title: 'Edit Category',
                category,
                errors: {},
                messages: req.flash()
            });
        } catch (error) {
            console.error('Category edit error:', error);
            req.flash('error', 'Failed to load category');
            res.redirect('/admin/categories');
        }
    },

    updateCategory: async (req, res) => {
        try {
            const category = await Category.findById(req.params.id);
            
            if (!category) {
                req.flash('error', 'Category not found');
                return res.redirect('/admin/categories');
            }

            const { error } = categoryValidation.update.validate(req.body);
            if (error) {
                const errors = {};
                error.details.forEach(detail => {
                    errors[detail.path[0]] = detail.message;
                });
                
                return res.render('admin/categoryForm', {
                    title: 'Edit Category',
                    category: { ...category.toObject(), ...req.body },
                    errors,
                    messages: req.flash()
                });
            }

            const existingCategory = await Category.findOne({ 
                name: { $regex: new RegExp(`^${req.body.name}$`, 'i') },
                _id: { $ne: req.params.id }
            });

            if (existingCategory) {
                return res.render('admin/categoryForm', {
                    title: 'Edit Category',
                    category: { ...category.toObject(), ...req.body },
                    errors: { name: 'Category with this name already exists' },
                    messages: req.flash()
                });
            }

            await Category.findByIdAndUpdate(req.params.id, req.body);
            req.flash('success', 'Category updated successfully');
            res.redirect('/admin/categories');
        } catch (error) {
            console.error('Category update error:', error);
            req.flash('error', 'Failed to update category');
            res.redirect('/admin/categories');
        }
    },

    deleteCategory: async (req, res) => {
        try {
            const category = await Category.findById(req.params.id);
            
            if (!category) {
                req.flash('error', 'Category not found');
                return res.redirect('/admin/categories');
            }

            // Find all products in this category
            const products = await Product.find({ category: req.params.id });
            const productsCount = products.length;

            // Delete all associated product images
            for (const product of products) {
                if (product.image && product.image.filename) {
                    try {
                        const imagePath = path.join(__dirname, '../../uploads', product.image.filename);
                        await fs.unlink(imagePath);
                    } catch (err) {
                        console.log('Image deletion failed for product:', product.name, err.message);
                    }
                }
            }

            // Soft delete all products in this category
            await Product.updateMany(
                { category: req.params.id },
                { isDeleted: true }
            );

            // Soft delete the category
            await category.softDelete();
            
            const successMessage = productsCount > 0 
                ? `Category deleted successfully along with ${productsCount} associated product${productsCount > 1 ? 's' : ''}`
                : 'Category deleted successfully';
                
            req.flash('success', successMessage);
            res.redirect('/admin/categories');
        } catch (error) {
            console.error('Category delete error:', error);
            req.flash('error', 'Failed to delete category');
            res.redirect('/admin/categories');
        }
    },

    // Product Management Methods
    
    listProducts: async (req, res) => {
        try {
            const products = await Product.find()
                .populate('category', 'name')
                .sort({ createdAt: -1 });
            
            res.render('admin/products', {
                title: 'Product Management',
                products,
                messages: req.flash()
            });
        } catch (error) {
            console.error('Products list error:', error);
            req.flash('error', 'Failed to load products');
            res.redirect('/admin');
        }
    },

    createProductForm: async (req, res) => {
        try {
            const categories = await Category.find().sort({ name: 1 });
            
            res.render('admin/productForm', {
                title: 'Add New Product',
                product: {},
                categories,
                errors: {},
                messages: req.flash()
            });
        } catch (error) {
            console.error('Product create form error:', error);
            req.flash('error', 'Failed to load categories');
            res.redirect('/admin/products');
        }
    },

    storeProduct: async (req, res) => {
        try {
            const categories = await Category.find().sort({ name: 1 });

            const { error } = productValidation.create.validate(req.body);
            if (error) {
                const errors = {};
                error.details.forEach(detail => {
                    errors[detail.path[0]] = detail.message;
                });
                
                return res.render('admin/productForm', {
                    title: 'Add New Product',
                    product: req.body,
                    categories,
                    errors,
                    messages: req.flash()
                });
            }

            const existingProduct = await Product.findOne({ 
                name: { $regex: new RegExp(`^${req.body.name}$`, 'i') }
            });

            if (existingProduct) {
                return res.render('admin/productForm', {
                    title: 'Add New Product',
                    product: req.body,
                    categories,
                    errors: { name: 'Product with this name already exists' },
                    messages: req.flash()
                });
            }

            const category = await Category.findById(req.body.category);
            if (!category) {
                return res.render('admin/productForm', {
                    title: 'Add New Product',
                    product: req.body,
                    categories,
                    errors: { category: 'Selected category does not exist' },
                    messages: req.flash()
                });
            }

            const productData = { ...req.body };

            if (req.file) {
                productData.image = {
                    filename: req.file.filename,
                    path: req.file.path,
                    size: req.file.size,
                    mimetype: req.file.mimetype
                };
            }

            const product = new Product(productData);
            await product.save();

            req.flash('success', 'Product created successfully');
            res.redirect('/admin/products');
        } catch (error) {
            console.error('Product store error:', error);
            req.flash('error', 'Failed to create product');
            
            const categories = await Category.find().sort({ name: 1 });
            res.render('admin/productForm', {
                title: 'Add New Product',
                product: req.body,
                categories,
                errors: {},
                messages: req.flash()
            });
        }
    },

    editProductForm: async (req, res) => {
        try {
            const product = await Product.findById(req.params.id);
            const categories = await Category.find().sort({ name: 1 });
            
            if (!product) {
                req.flash('error', 'Product not found');
                return res.redirect('/admin/products');
            }

            res.render('admin/productForm', {
                title: 'Edit Product',
                product,
                categories,
                errors: {},
                messages: req.flash()
            });
        } catch (error) {
            console.error('Product edit error:', error);
            req.flash('error', 'Failed to load product');
            res.redirect('/admin/products');
        }
    },

    updateProduct: async (req, res) => {
        try {
            const product = await Product.findById(req.params.id);
            const categories = await Category.find().sort({ name: 1 });
            
            if (!product) {
                req.flash('error', 'Product not found');
                return res.redirect('/admin/products');
            }

            const { error } = productValidation.update.validate(req.body);
            if (error) {
                const errors = {};
                error.details.forEach(detail => {
                    errors[detail.path[0]] = detail.message;
                });
                
                return res.render('admin/productForm', {
                    title: 'Edit Product',
                    product: { ...product.toObject(), ...req.body },
                    categories,
                    errors,
                    messages: req.flash()
                });
            }

            const existingProduct = await Product.findOne({ 
                name: { $regex: new RegExp(`^${req.body.name}$`, 'i') },
                _id: { $ne: req.params.id }
            });

            if (existingProduct) {
                return res.render('admin/productForm', {
                    title: 'Edit Product',
                    product: { ...product.toObject(), ...req.body },
                    categories,
                    errors: { name: 'Product with this name already exists' },
                    messages: req.flash()
                });
            }

            const category = await Category.findById(req.body.category);
            if (!category) {
                return res.render('admin/productForm', {
                    title: 'Edit Product',
                    product: { ...product.toObject(), ...req.body },
                    categories,
                    errors: { category: 'Selected category does not exist' },
                    messages: req.flash()
                });
            }

            const updateData = { ...req.body };

            if (req.file) {
                if (product.image && product.image.filename) {
                    try {
                        const oldImagePath = path.join(__dirname, '../../uploads', product.image.filename);
                        await fs.unlink(oldImagePath);
                    } catch (err) {
                        console.log('Old image deletion failed:', err.message);
                    }
                }

                updateData.image = {
                    filename: req.file.filename,
                    path: req.file.path,
                    size: req.file.size,
                    mimetype: req.file.mimetype
                };
            }

            await Product.findByIdAndUpdate(req.params.id, updateData);
            req.flash('success', 'Product updated successfully');
            res.redirect('/admin/products');
        } catch (error) {
            console.error('Product update error:', error);
            req.flash('error', 'Failed to update product');
            res.redirect('/admin/products');
        }
    },

    deleteProduct: async (req, res) => {
        try {
            const product = await Product.findById(req.params.id);
            
            if (!product) {
                req.flash('error', 'Product not found');
                return res.redirect('/admin/products');
            }

            if (product.image && product.image.filename) {
                try {
                    const imagePath = path.join(__dirname, '../../uploads', product.image.filename);
                    await fs.unlink(imagePath);
                } catch (err) {
                    console.log('Image deletion failed:', err.message);
                }
            }

            await product.softDelete();
            req.flash('success', 'Product deleted successfully');
            res.redirect('/admin/products');
        } catch (error) {
            console.error('Product delete error:', error);
            req.flash('error', 'Failed to delete product');
            res.redirect('/admin/products');
        }
    },

    // Customer Portal Methods
    
    home: async (req, res) => {
        try {
            const { keyword = '', category = '' } = req.query;
            const page = parseInt(req.query.page) || 1;
            const limit = 12;
            const skip = (page - 1) * limit;

            let searchQuery = {};

            if (keyword && keyword.trim()) {
                searchQuery.$or = [
                    { name: { $regex: keyword.trim(), $options: 'i' } },
                    { description: { $regex: keyword.trim(), $options: 'i' } }
                ];
            }

            if (category && category.trim()) {
                const categoryDoc = await Category.findById(category);
                if (categoryDoc) {
                    searchQuery.category = category;
                }
            }

            const products = await Product.find(searchQuery)
                .populate('category', 'name slug')
                .sort({ createdAt: -1 })
                .skip(skip)
                .limit(limit);

            const totalProducts = await Product.countDocuments(searchQuery);
            const totalPages = Math.ceil(totalProducts / limit);
            const categories = await Category.find().sort({ name: 1 });

            res.render('customer/home', {
                title: 'Product Listing Portal',
                products,
                categories,
                currentFilters: {
                    keyword: keyword || '',
                    category: category || ''
                },
                pagination: {
                    currentPage: page,
                    totalPages,
                    hasNext: page < totalPages,
                    hasPrev: page > 1,
                    nextPage: page + 1,
                    prevPage: page - 1
                },
                totalProducts,
                messages: req.flash()
            });
        } catch (error) {
            console.error('Homepage error:', error);
            req.flash('error', 'Failed to load products');
            
            const categories = await Category.find().sort({ name: 1 });
            res.render('customer/home', {
                title: 'Product Listing Portal',
                products: [],
                categories: categories || [],
                currentFilters: {
                    keyword: req.query.keyword || '',
                    category: req.query.category || ''
                },
                pagination: {
                    currentPage: 1,
                    totalPages: 0,
                    hasNext: false,
                    hasPrev: false,
                    nextPage: 1,
                    prevPage: 1
                },
                totalProducts: 0,
                messages: req.flash()
            });
        }
    },

    categoryProducts: async (req, res) => {
        try {
            const { slug } = req.params;
            const page = parseInt(req.query.page) || 1;
            const limit = 12;
            const skip = (page - 1) * limit;

            // Find the category by slug
            const category = await Category.findOne({ slug });
            if (!category) {
                req.flash('error', 'Category not found');
                return res.redirect('/');
            }

            // Get products in this category
            const products = await Product.find({ category: category._id })
                .populate('category', 'name slug')
                .sort({ createdAt: -1 })
                .skip(skip)
                .limit(limit);

            const totalProducts = await Product.countDocuments({ category: category._id });
            const totalPages = Math.ceil(totalProducts / limit);
            const categories = await Category.find().sort({ name: 1 });

            res.render('customer/home', {
                title: `${category.name} Products`,
                products,
                categories,
                currentFilters: {
                    keyword: '',
                    category: category._id.toString()
                },
                pagination: {
                    currentPage: page,
                    totalPages,
                    hasNext: page < totalPages,
                    hasPrev: page > 1,
                    nextPage: page + 1,
                    prevPage: page - 1
                },
                totalProducts,
                categoryName: category.name,
                messages: req.flash()
            });
        } catch (error) {
            console.error('Category products error:', error);
            req.flash('error', 'Failed to load category products');
            res.redirect('/');
        }
    },

    productDetails: async (req, res) => {
        try {
            const { identifier } = req.params;
            
            let product;
            
            if (identifier.match(/^[0-9a-fA-F]{24}$/)) {
                product = await Product.findById(identifier).populate('category', 'name slug');
            } else {
                product = await Product.findOne({ slug: identifier }).populate('category', 'name slug');
            }
            
            if (!product) {
                req.flash('error', 'Product not found');
                return res.redirect('/');
            }

            const relatedProducts = await Product.find({
                category: product.category._id,
                _id: { $ne: product._id }
            })
            .populate('category', 'name slug')
            .limit(4)
            .sort({ createdAt: -1 });

            res.render('customer/productDetails', {
                title: product.name,
                product,
                relatedProducts,
                messages: req.flash()
            });
        } catch (error) {
            console.error('Product detail error:', error);
            req.flash('error', 'Failed to load product details');
            res.redirect('/');
        }
    }
};

module.exports = ProductController;