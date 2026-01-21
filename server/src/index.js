/**
 * Cottage API Server
 * Express server with all routes and middleware
 */

import express from 'express';
import cors from 'cors';
import { config } from './config/index.js';
import { errorHandler, notFoundHandler } from './middleware/errorHandler.js';

// Import routes
import authRoutes from './routes/auth.js';
import productRoutes from './routes/products.js';
import sellerRoutes from './routes/sellers.js';
import reviewRoutes from './routes/reviews.js';
import portfolioRoutes from './routes/portfolio.js';
import complianceRoutes from './routes/compliance.js';
import orderRoutes from './routes/orders.js';

const app = express();

// ============================================
// MIDDLEWARE
// ============================================

// CORS
app.use(cors({
  origin: config.cors.origin,
  credentials: config.cors.credentials,
}));

// Body parsing
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

// Request logging (development)
if (config.nodeEnv === 'development') {
  app.use((req, res, next) => {
    console.log(`${new Date().toISOString()} ${req.method} ${req.path}`);
    next();
  });
}

// ============================================
// HEALTH CHECK
// ============================================

app.get('/health', (req, res) => {
  res.json({
    status: 'healthy',
    timestamp: new Date().toISOString(),
    version: '1.0.0',
  });
});

// ============================================
// API ROUTES
// ============================================

app.use('/api/auth', authRoutes);
app.use('/api/products', productRoutes);
app.use('/api/sellers', sellerRoutes);
app.use('/api/reviews', reviewRoutes);
app.use('/api/portfolio', portfolioRoutes);
app.use('/api/compliance', complianceRoutes);
app.use('/api/orders', orderRoutes);

// ============================================
// API DOCUMENTATION
// ============================================

app.get('/api', (req, res) => {
  res.json({
    name: 'Cottage API',
    version: '1.0.0',
    description: 'Hyperlocal marketplace for compliant homemade goods',
    endpoints: {
      auth: {
        'POST /api/auth/register': 'Register new user',
        'POST /api/auth/login': 'Login',
        'POST /api/auth/refresh': 'Refresh token',
        'GET /api/auth/me': 'Get current user',
        'PATCH /api/auth/me': 'Update profile',
      },
      products: {
        'POST /api/products/submit': 'Submit product for validation',
        'GET /api/products': 'List products',
        'GET /api/products/:id': 'Get product details',
        'PATCH /api/products/:id': 'Update product',
        'DELETE /api/products/:id': 'Archive product',
        'POST /api/products/:id/favorite': 'Toggle favorite',
      },
      sellers: {
        'GET /api/sellers': 'List sellers',
        'GET /api/sellers/:id': 'Get seller profile',
        'GET /api/sellers/:id/products': 'Get seller products',
        'GET /api/sellers/:id/reviews': 'Get seller reviews',
        'GET /api/sellers/me/dashboard': 'Seller dashboard',
      },
      reviews: {
        'GET /api/reviews/product/:productId': 'Product reviews',
        'GET /api/reviews/seller/:sellerId': 'Seller reviews',
        'POST /api/reviews': 'Create review',
        'PATCH /api/reviews/:id': 'Update review',
        'POST /api/reviews/:id/response': 'Seller response',
        'POST /api/reviews/:id/helpful': 'Mark helpful',
      },
      portfolio: {
        'GET /api/portfolio/seller/:sellerId': 'Seller portfolio',
        'POST /api/portfolio': 'Add portfolio item',
        'PATCH /api/portfolio/:id': 'Update item',
        'DELETE /api/portfolio/:id': 'Delete item',
      },
      compliance: {
        'POST /api/compliance/validate': 'Full validation',
        'POST /api/compliance/quick-check': 'Quick eligibility check',
        'POST /api/compliance/generate-disclosures': 'Generate labels',
        'POST /api/compliance/ask': 'Ask compliance question',
        'GET /api/compliance/industries': 'List industries',
        'GET /api/compliance/jurisdictions': 'List supported states',
      },
      orders: {
        'POST /api/orders': 'Create order',
        'GET /api/orders': 'Buyer orders',
        'GET /api/orders/sales': 'Seller orders',
        'GET /api/orders/:id': 'Order details',
        'PATCH /api/orders/:id/status': 'Update status',
      },
    },
  });
});

// ============================================
// ERROR HANDLING
// ============================================

// 404 handler
app.use(notFoundHandler);

// Global error handler
app.use(errorHandler);

// ============================================
// START SERVER
// ============================================

const PORT = config.port;

app.listen(PORT, () => {
  console.log(`
╔═══════════════════════════════════════════════════════════╗
║                                                           ║
║   🏡 Cottage API Server                             ║
║                                                           ║
║   Environment: ${config.nodeEnv.padEnd(40)}║
║   Port: ${String(PORT).padEnd(47)}║
║   API Docs: http://localhost:${PORT}/api${' '.repeat(23)}║
║                                                           ║
╚═══════════════════════════════════════════════════════════╝
  `);
});

export default app;
