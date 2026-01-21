# Cottage

A hyperlocal marketplace for compliant homemade goods, connecting artisan makers with local buyers while ensuring regulatory compliance through AI-powered validation.

## Features

- **AI-Powered Compliance Validation** - Automated product review against cottage food laws, CPSC regulations, and state-specific requirements
- **Multi-Industry Support** - Food, candles, bath & body, textiles, and woodworking
- **Multi-Jurisdiction Rules** - Connecticut, New York, Massachusetts, and federal regulations
- **Seller Portfolios** - Showcase past work and custom order capabilities
- **Review System** - Product and seller reviews with seller responses
- **Order Management** - Direct buyer-seller communication and pickup coordination

## Tech Stack

- **Frontend**: React 18, Vite, React Router 6
- **Backend**: Node.js, Express, Prisma ORM
- **Database**: PostgreSQL
- **AI**: Anthropic Claude API for compliance validation
- **Styling**: Custom CSS design system

## Quick Start

### Prerequisites

- Node.js 20+
- PostgreSQL 15+ (or Docker)
- Anthropic API key

### Option 1: Using Docker (Recommended)

```bash
# Clone and enter directory
cd cottage

# Copy environment file
cp .env.example .env

# Add your Anthropic API key to .env
# ANTHROPIC_API_KEY=your-key-here

# Start all services
docker-compose up -d

# Run database migrations
docker-compose exec server npx prisma migrate dev

# Seed the database (optional)
docker-compose exec server npm run seed
```

The app will be available at:
- Frontend: http://localhost:5173
- API: http://localhost:3001
- API Docs: http://localhost:3001/api

### Option 2: Manual Setup

```bash
# Install dependencies
npm install

# Set up environment
cp .env.example .env
# Edit .env with your database URL and Anthropic API key

# Set up database
cd server
npx prisma migrate dev
npm run seed  # Optional: add sample data

# Start development servers (from root)
cd ..
npm run dev
```

## Project Structure

```
cottage/
├── client/                 # React frontend
│   ├── src/
│   │   ├── components/    # Reusable UI components
│   │   │   ├── layout/    # Header, Footer, Layout
│   │   │   ├── products/  # ProductCard, ProductGrid
│   │   │   ├── reviews/   # StarRating, ReviewCard
│   │   │   └── ui/        # Button, Input, Modal, Select
│   │   ├── context/       # React context (Auth)
│   │   ├── hooks/         # Custom hooks (useApi)
│   │   ├── pages/         # Page components
│   │   └── styles/        # Global CSS
│   └── public/
│
├── server/                 # Express backend
│   ├── prisma/
│   │   ├── schema.prisma  # Database schema
│   │   └── seed.js        # Sample data
│   └── src/
│       ├── config/        # Environment config
│       ├── middleware/    # Auth, validation, errors
│       ├── routes/        # API endpoints
│       └── services/
│           └── compliance/  # AI validation engine
│               ├── industries/     # Industry rules
│               └── jurisdictions/  # State/federal rules
│
└── docker-compose.yml      # Docker configuration
```

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login
- `POST /api/auth/refresh` - Refresh token
- `GET /api/auth/me` - Get current user
- `PATCH /api/auth/me` - Update profile

### Products
- `POST /api/products/submit` - Submit product for validation
- `GET /api/products` - List products (with filters)
- `GET /api/products/:id` - Get product details
- `PATCH /api/products/:id` - Update product
- `DELETE /api/products/:id` - Archive product

### Sellers
- `GET /api/sellers` - List sellers
- `GET /api/sellers/:id` - Get seller profile
- `GET /api/sellers/:id/products` - Get seller's products
- `GET /api/sellers/me/dashboard` - Seller dashboard stats

### Compliance
- `POST /api/compliance/validate` - Full AI validation
- `POST /api/compliance/quick-check` - Quick eligibility check
- `POST /api/compliance/ask` - Ask compliance question

### Reviews
- `GET /api/reviews/product/:productId` - Product reviews
- `POST /api/reviews` - Create review
- `POST /api/reviews/:id/response` - Seller response

### Orders
- `POST /api/orders` - Create order
- `GET /api/orders` - Buyer's orders
- `GET /api/orders/sales` - Seller's orders
- `PATCH /api/orders/:id/status` - Update order status

## Compliance Engine

The compliance engine validates products against:

### Industry Rules
- **Food**: Cottage food laws, labeling, allergen disclosure
- **Candles**: Fire safety warnings, wick requirements
- **Bath & Body**: Cosmetic labeling, ingredient disclosure
- **Textiles**: Fiber content, flammability standards
- **Woodworking**: Food-safe finishes, CPSIA compliance

### Jurisdiction Rules
- **Federal**: FDA, FTC, CPSC, CPSIA requirements
- **Connecticut**: Cottage food law ($50k limit), direct sales
- **New York**: Home processor license, venue sales
- **Massachusetts**: Residential kitchen law, farmers markets

## Environment Variables

```env
# Database
DATABASE_URL=postgresql://user:pass@localhost:5432/cottage_local

# JWT
JWT_SECRET=your-secret-key
JWT_EXPIRES_IN=7d

# Anthropic AI
ANTHROPIC_API_KEY=your-api-key

# Server
PORT=3001
NODE_ENV=development

# Client
VITE_API_URL=http://localhost:3001
```

## Test Accounts

After running the seed script:

| Role | Email | Password |
|------|-------|----------|
| Buyer | buyer@example.com | password123 |
| Seller (Food) | sweetmary@example.com | password123 |
| Seller (Candles) | candlemaker@example.com | password123 |
| Seller (Bath & Body) | soapartisan@example.com | password123 |
| Seller (Woodworking) | woodworker@example.com | password123 |

## Scripts

```bash
# Root
npm run dev          # Start both client and server
npm run build        # Build for production

# Server
cd server
npm run dev          # Start with nodemon
npm run start        # Production start
npm run seed         # Seed database

# Client
cd client
npm run dev          # Start Vite dev server
npm run build        # Build for production
npm run preview      # Preview production build
```

## License

MIT
