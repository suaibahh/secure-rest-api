const express = require('express');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const helmet = require('helmet');
const cors = require('cors');
const rateLimit = require('express-rate-limit');
const { body, validationResult } = require('express-validator');
require('dotenv').config();

const app = express();

// ============================================
// SECURITY MIDDLEWARE
// ============================================

// Helmet untuk security headers
app.use(helmet());

// CORS configuration
app.use(cors({
  origin: process.env.NODE_ENV === 'production' 
    ? ['https://yourdomain.com'] // Ganti dengan domain Anda
    : '*',
  credentials: true
}));

// Rate limiting untuk mencegah brute force
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 menit
  max: 100, // maksimal 100 request per IP
  message: 'Terlalu banyak request dari IP ini, coba lagi nanti'
});
app.use('/api/', limiter);

// Stricter rate limit untuk login
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 5, // maksimal 5 login attempts
  message: 'Terlalu banyak percobaan login, coba lagi dalam 15 menit'
});

// Body parser
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Force HTTPS di production
app.use((req, res, next) => {
  if (process.env.NODE_ENV === 'production' && req.headers['x-forwarded-proto'] !== 'https') {
    return res.redirect('https://' + req.headers.host + req.url);
  }
  next();
});

// ============================================
// DATABASE SIMULASI (Gunakan MongoDB/PostgreSQL di production)
// ============================================

const users = [];
const products = [
  { id: 1, name: 'Laptop', price: 15000000, stock: 10 },
  { id: 2, name: 'Mouse', price: 150000, stock: 50 },
  { id: 3, name: 'Keyboard', price: 500000, stock: 30 }
];

// ============================================
// JWT MIDDLEWARE
// ============================================

const authenticateToken = (req, res, next) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1]; // Bearer TOKEN

  if (!token) {
    return res.status(401).json({ 
      success: false, 
      message: 'Token tidak ditemukan. Akses ditolak.' 
    });
  }

  jwt.verify(token, process.env.JWT_SECRET, (err, user) => {
    if (err) {
      return res.status(403).json({ 
        success: false, 
        message: 'Token tidak valid atau kadaluarsa' 
      });
    }
    req.user = user;
    next();
  });
};

// ============================================
// VALIDATION MIDDLEWARE
// ============================================

const validateRegister = [
  body('username').trim().isLength({ min: 3 }).withMessage('Username minimal 3 karakter'),
  body('email').isEmail().normalizeEmail().withMessage('Email tidak valid'),
  body('password').isLength({ min: 6 }).withMessage('Password minimal 6 karakter')
];

const validateLogin = [
  body('email').isEmail().normalizeEmail().withMessage('Email tidak valid'),
  body('password').notEmpty().withMessage('Password harus diisi')
];

// ============================================
// ROUTES - PUBLIC
// ============================================

// Root endpoint
app.get('/', (req, res) => {
  res.json({
    success: true,
    message: 'Secure REST API dengan HTTPS dan JWT',
    version: '1.0.0',
    endpoints: {
      public: [
        'POST /api/register',
        'POST /api/login',
        'GET /api/health'
      ],
      protected: [
        'GET /api/profile',
        'GET /api/products',
        'POST /api/products',
        'PUT /api/products/:id',
        'DELETE /api/products/:id'
      ]
    }
  });
});

// Health check
app.get('/api/health', (req, res) => {
  res.json({ 
    success: true, 
    status: 'OK', 
    timestamp: new Date().toISOString(),
    https: req.secure || req.headers['x-forwarded-proto'] === 'https'
  });
});

// Register
app.post('/api/register', validateRegister, async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ 
        success: false, 
        errors: errors.array() 
      });
    }

    const { username, email, password } = req.body;

    // Cek apakah user sudah ada
    const existingUser = users.find(u => u.email === email);
    if (existingUser) {
      return res.status(400).json({ 
        success: false, 
        message: 'Email sudah terdaftar' 
      });
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    // Simpan user
    const newUser = {
      id: users.length + 1,
      username,
      email,
      password: hashedPassword,
      createdAt: new Date().toISOString()
    };
    users.push(newUser);

    res.status(201).json({
      success: true,
      message: 'Registrasi berhasil',
      data: {
        id: newUser.id,
        username: newUser.username,
        email: newUser.email
      }
    });
  } catch (error) {
    res.status(500).json({ 
      success: false, 
      message: 'Terjadi kesalahan server',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

// Login
app.post('/api/login', authLimiter, validateLogin, async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ 
        success: false, 
        errors: errors.array() 
      });
    }

    const { email, password } = req.body;

    // Cari user
    const user = users.find(u => u.email === email);
    if (!user) {
      return res.status(401).json({ 
        success: false, 
        message: 'Email atau password salah' 
      });
    }

    // Verifikasi password
    const validPassword = await bcrypt.compare(password, user.password);
    if (!validPassword) {
      return res.status(401).json({ 
        success: false, 
        message: 'Email atau password salah' 
      });
    }

    // Generate JWT token
    const token = jwt.sign(
      { 
        id: user.id, 
        email: user.email,
        username: user.username 
      },
      process.env.JWT_SECRET,
      { expiresIn: process.env.JWT_EXPIRE }
    );

    res.json({
      success: true,
      message: 'Login berhasil',
      data: {
        token,
        user: {
          id: user.id,
          username: user.username,
          email: user.email
        }
      }
    });
  } catch (error) {
    res.status(500).json({ 
      success: false, 
      message: 'Terjadi kesalahan server',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

// ============================================
// ROUTES - PROTECTED
// ============================================

// Get Profile (Protected)
app.get('/api/profile', authenticateToken, (req, res) => {
  const user = users.find(u => u.id === req.user.id);
  if (!user) {
    return res.status(404).json({ 
      success: false, 
      message: 'User tidak ditemukan' 
    });
  }

  res.json({
    success: true,
    data: {
      id: user.id,
      username: user.username,
      email: user.email,
      createdAt: user.createdAt
    }
  });
});

// Get All Products (Protected)
app.get('/api/products', authenticateToken, (req, res) => {
  res.json({
    success: true,
    data: products
  });
});

// Get Single Product (Protected)
app.get('/api/products/:id', authenticateToken, (req, res) => {
  const product = products.find(p => p.id === parseInt(req.params.id));
  
  if (!product) {
    return res.status(404).json({ 
      success: false, 
      message: 'Produk tidak ditemukan' 
    });
  }

  res.json({
    success: true,
    data: product
  });
});

// Create Product (Protected)
app.post('/api/products', authenticateToken, [
  body('name').trim().notEmpty().withMessage('Nama produk harus diisi'),
  body('price').isNumeric().withMessage('Harga harus berupa angka'),
  body('stock').isInt({ min: 0 }).withMessage('Stok harus berupa angka positif')
], (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ 
      success: false, 
      errors: errors.array() 
    });
  }

  const { name, price, stock } = req.body;
  const newProduct = {
    id: products.length + 1,
    name,
    price: parseFloat(price),
    stock: parseInt(stock)
  };

  products.push(newProduct);

  res.status(201).json({
    success: true,
    message: 'Produk berhasil ditambahkan',
    data: newProduct
  });
});

// Update Product (Protected)
app.put('/api/products/:id', authenticateToken, (req, res) => {
  const productIndex = products.findIndex(p => p.id === parseInt(req.params.id));
  
  if (productIndex === -1) {
    return res.status(404).json({ 
      success: false, 
      message: 'Produk tidak ditemukan' 
    });
  }

  const { name, price, stock } = req.body;
  products[productIndex] = {
    ...products[productIndex],
    name: name || products[productIndex].name,
    price: price || products[productIndex].price,
    stock: stock !== undefined ? stock : products[productIndex].stock
  };

  res.json({
    success: true,
    message: 'Produk berhasil diupdate',
    data: products[productIndex]
  });
});

// Delete Product (Protected)
app.delete('/api/products/:id', authenticateToken, (req, res) => {
  const productIndex = products.findIndex(p => p.id === parseInt(req.params.id));
  
  if (productIndex === -1) {
    return res.status(404).json({ 
      success: false, 
      message: 'Produk tidak ditemukan' 
    });
  }

  products.splice(productIndex, 1);

  res.json({
    success: true,
    message: 'Produk berhasil dihapus'
  });
});

// ============================================
// ERROR HANDLING
// ============================================

// 404 Handler
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: 'Endpoint tidak ditemukan'
  });
});

// Global Error Handler
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({
    success: false,
    message: 'Terjadi kesalahan server',
    error: process.env.NODE_ENV === 'development' ? err.message : undefined
  });
});

// ============================================
// START SERVER
// ============================================

const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
  console.log(`✅ Server berjalan di port ${PORT}`);
  console.log(`🔒 HTTPS: ${process.env.NODE_ENV === 'production' ? 'Enabled' : 'Disabled'}`);
  console.log(`📝 Environment: ${process.env.NODE_ENV || 'development'}`);
});