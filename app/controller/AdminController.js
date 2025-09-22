const Category = require('../model/Category');
const Product = require('../model/Product');

const AdminController = {
    // Dashboard - Show stats and navigation
    dashboard: async (req, res) => {
        try {
            const totalProducts = await Product.countDocuments();
            const totalCategories = await Category.countDocuments();

            res.render('admin/dashboard', {
                title: 'Admin Dashboard',
                totalProducts,
                totalCategories,
                messages: req.flash()
            });
        } catch (error) {
            console.error('Dashboard error:', error);
            req.flash('error', 'Failed to load dashboard data');
            res.render('admin/dashboard', {
                title: 'Admin Dashboard',
                totalProducts: 0,
                totalCategories: 0,
                messages: req.flash()
            });
        }
    }
};

module.exports = AdminController;