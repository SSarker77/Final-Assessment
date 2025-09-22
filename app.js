const express = require('express');
const path = require('path');
const dotenv = require('dotenv');
const methodOverride = require('method-override');
const session = require('express-session');
const flash = require('connect-flash');
const dbCon = require('./app/config/dbCon');
const cors = require("cors")

dotenv.config({ quiet: true });
const app = express();

// Connect to MongoDB
dbCon();

app.use(cors())

// Content Security Policy middleware
app.use((req, res, next) => {
    res.setHeader(
        'Content-Security-Policy',
        "default-src 'self'; style-src 'self' 'unsafe-inline' https://cdn.jsdelivr.net https://cdnjs.cloudflare.com; script-src 'self' 'unsafe-inline' https://cdn.jsdelivr.net https://cdnjs.cloudflare.com; img-src 'self' data: https:; font-src 'self' https://cdn.jsdelivr.net https://cdnjs.cloudflare.com; connect-src 'self';"
    );
    next();
});

app.use(express.json());

// Middleware to parse request bodies
app.use(express.urlencoded({ extended: true }));
app.use(express.json());

// Method override for PUT/DELETE in forms
app.use(methodOverride('_method'));

// Static files
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));
app.use(express.static('public')); // just in case

// Session setup
app.use(session({
  secret: 'adminsecret123',
  resave: false,
  saveUninitialized: true,
}));

// Flash message middleware
app.use(flash());
app.use((req, res, next) => {
  res.locals.success = req.flash('success');
  res.locals.error = req.flash('error');
  next();
});

// View engine setup
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

// Custom Routes
const adminRoutes = require('./app/routes/adminRoutes');
const customerRoutes = require('./app/routes/customerRoutes');

app.use('/admin', adminRoutes);       // Admin Panel
app.use('/', customerRoutes);          // Customer Portal

// 404 Handler
app.use((req, res, next) => {
  res.status(404).send('Page Not Found');
});

// Server start
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`🚀 Server running at http://localhost:${PORT}`);
  console.log(`Admin Panel: http://localhost:${PORT}/admin`);
  console.log(`Customer Portal: http://localhost:${PORT}/`);
});
