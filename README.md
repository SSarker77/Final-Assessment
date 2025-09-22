# Product Management System

A comprehensive Node.js web application for managing products with an admin panel and customer portal. Built using Express.js, MongoDB, EJS templating, and Bootstrap for a professional, responsive design.

## Features

### Admin Panel (/admin)
- **Dashboard**: Overview with product and category statistics
- **Category Management**: Create, read, update, delete categories with slug generation
- **Product Management**: Full CRUD operations with image upload using Multer
- **Soft Delete**: Products and categories are soft-deleted, not permanently removed
- **Form Validation**: Comprehensive validation using Joi
- **Flash Messages**: Success and error notifications
- **Professional UI**: Modern, responsive design with Bootstrap 5

### Customer Portal (/)
- **Product Listing**: Browse all products with pagination
- **Search & Filter**: Search by keyword and filter by category
- **Product Details**: Detailed product view with related products
- **Category Browsing**: View products by specific category
- **Responsive Design**: Mobile-friendly interface
- **SEO-Friendly URLs**: Slug-based URLs for products and categories

## Technology Stack

- **Backend**: Node.js, Express.js
- **Database**: MongoDB with Mongoose ODM
- **Template Engine**: EJS
- **File Upload**: Multer
- **Validation**: Joi
- **Styling**: Bootstrap 5, Font Awesome icons
- **Session Management**: express-session
- **Flash Messages**: connect-flash

## Project Structure

```
Server/
├── app/
│   ├── config/
│   │   └── dbCon.js              # Database configuration
│   ├── controller/
│   │   ├── adminController.js    # Admin dashboard controller
│   │   ├── categoryController.js # Category CRUD operations
│   │   ├── productController.js  # Product CRUD operations
│   │   └── homeController.js     # Customer portal controller
│   ├── helper/
│   │   ├── httpStatusCode.js     # HTTP status codes
│   │   └── validation.js         # Joi validation schemas
│   ├── middleware/
│   │   ├── upload.js            # Multer file upload configuration
│   │   └── validation.js        # Validation middleware
│   ├── model/
│   │   ├── Category.js          # Category schema
│   │   └── Product.js           # Product schema
│   └── routes/
│       ├── adminRoutes.js       # Admin panel routes
│       └── customerRoutes.js    # Customer portal routes
├── uploads/                     # File upload directory
├── views/
│   ├── layouts/
│   │   ├── admin.ejs           # Admin panel layout
│   │   └── customer.ejs        # Customer portal layout
│   ├── admin/
│   │   ├── dashboard.ejs
│   │   ├── categories/
│   │   │   ├── index.ejs
│   │   │   ├── create.ejs
│   │   │   └── edit.ejs
│   │   └── products/
│   │       ├── index.ejs
│   │       ├── create.ejs
│   │       └── edit.ejs
│   └── customer/
│       ├── index.ejs           # Homepage
│       ├── product-detail.ejs
│       ├── category.ejs
│       ├── 404.ejs
│       └── error.ejs
├── app.js                      # Main application file
├── package.json
├── .env.example               # Environment variables template
└── README.md
```

## Installation & Setup

### Prerequisites
- Node.js (v14 or higher)
- MongoDB (local installation or MongoDB Atlas)

### Step 1: Clone/Download the Project
```bash
# Navigate to your project directory
cd "c:\Users\sarke\OneDrive\Desktop\Final Assesment\Server"
```

### Step 2: Install Dependencies
```bash
npm install
```

### Step 3: Environment Configuration
1. Copy `.env.example` to `.env`
2. Update the environment variables:
```env
MONGODB_URL=mongodb://localhost:27017/product-management-system
SESSION_SECRET=your-secret-key-here
PORT=3000
NODE_ENV=development
```

### Step 4: Start MongoDB
Make sure MongoDB is running on your system:
```bash
# For local MongoDB installation
mongod
```

### Step 5: Run the Application
```bash
# Development mode (with nodemon)
npm run dev

# Production mode
npm start
```

### Step 6: Access the Application
- **Customer Portal**: http://localhost:3000/
- **Admin Panel**: http://localhost:3000/admin

## Usage Guide

### Admin Panel Features

#### Dashboard
- View total products and categories
- Quick access to management sections

#### Category Management
1. Navigate to `/admin/categories`
2. Click "Add New Category" to create categories
3. Use Edit/Delete buttons to manage existing categories
4. Categories with products cannot be deleted

#### Product Management
1. Navigate to `/admin/products`
2. Click "Add New Product" to create products
3. Fill in required fields: name, category, description
4. Upload product image (optional, max 5MB)
5. Use Edit button to modify products and update images
6. Delete removes products and their associated images

### Customer Portal Features

#### Browse Products
- View all products on the homepage
- Use search bar to find products by name or description
- Filter products by category using the dropdown
- Navigate through pages using pagination

#### Product Details
- Click on any product to view detailed information
- See related products from the same category
- Use breadcrumb navigation to go back

#### Category Browsing
- Click on category badges to view products in that category
- Access category pages directly via URLs like `/category/electronics`

## API Endpoints

### Admin Routes
- `GET /admin` - Dashboard
- `GET /admin/categories` - List categories
- `POST /admin/categories` - Create category
- `PUT /admin/categories/:id` - Update category
- `DELETE /admin/categories/:id` - Delete category
- `GET /admin/products` - List products
- `POST /admin/products` - Create product (with file upload)
- `PUT /admin/products/:id` - Update product (with file upload)
- `DELETE /admin/products/:id` - Delete product

### Customer Routes
- `GET /` - Homepage with search and filters
- `GET /product/:identifier` - Product detail (by slug or ID)
- `GET /category/:slug` - Category products page

## Validation Rules

### Category Validation
- Name: Required, 2-100 characters
- Slug: Auto-generated from name

### Product Validation
- Name: Required, 2-200 characters
- Category: Required, valid ObjectId
- Description: Required, 10-2000 characters
- Image: Optional, max 5MB, images only

## File Upload Configuration

- **Storage**: Local filesystem in `/uploads` directory
- **Allowed formats**: JPG, PNG, GIF
- **File size limit**: 5MB
- **Naming**: Timestamp-based unique filenames
- **Cleanup**: Old images are deleted when products are updated or deleted

## Database Schema

### Category Schema
```javascript
{
  name: String (required, unique)
  slug: String (auto-generated, unique)
  isDeleted: Boolean (default: false)
  createdAt: Date
  updatedAt: Date
}
```

### Product Schema
```javascript
{
  name: String (required)
  slug: String (auto-generated, unique)
  category: ObjectId (ref: Category, required)
  description: String (required)
  image: {
    filename: String
    path: String
    size: Number
    mimetype: String
  }
  isDeleted: Boolean (default: false)
  createdAt: Date
  updatedAt: Date
}
```

## Development Notes

### Key Features Implemented
- ✅ MVC Architecture
- ✅ Soft Delete for products and categories
- ✅ Image upload with Multer
- ✅ Form validation with Joi
- ✅ Flash messages for user feedback
- ✅ SEO-friendly URLs with slugs
- ✅ Responsive design with Bootstrap 5
- ✅ Search and filtering functionality
- ✅ Pagination for large datasets
- ✅ Error handling and custom error pages

### Security Considerations
- Form validation on both client and server side
- File type and size restrictions for uploads
- MongoDB injection protection via Mongoose
- Session-based flash messages
- Proper error handling without exposing sensitive data

## Troubleshooting

### Common Issues

1. **MongoDB Connection Error**
   - Ensure MongoDB is running
   - Check the MONGODB_URL in .env file
   - Verify database permissions

2. **File Upload Issues**
   - Check if uploads directory exists and is writable
   - Verify file size limits
   - Ensure proper file types (images only)

3. **Port Already in Use**
   - Change PORT in .env file
   - Kill process using the port: `netstat -ano | findstr :3000`

4. **Missing Dependencies**
   - Run `npm install` to install all required packages
   - Check package.json for any missing dependencies

## Contributing

1. Follow the existing code structure and naming conventions
2. Add appropriate validation for new features
3. Include error handling for all operations
4. Update documentation for any new features
5. Test thoroughly before submitting changes

## License

This project is for educational purposes as part of a practical assignment.