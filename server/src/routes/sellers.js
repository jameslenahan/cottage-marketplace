/**
 * Seller Routes
 * Public seller profiles and seller-specific operations
 */

import { Router } from 'express';
import { query, param } from 'express-validator';
import { PrismaClient } from '@prisma/client';
import { validate } from '../middleware/validate.js';
import { authenticate, optionalAuth, requireSeller } from '../middleware/auth.js';
import { asyncHandler } from '../middleware/errorHandler.js';

const router = Router();
const prisma = new PrismaClient();

/**
 * GET /api/sellers
 * List sellers with filters
 */
router.get(
  '/',
  [
    query('industry').optional(),
    query('state').optional(),
    query('city').optional(),
    query('search').optional(),
    query('page').optional().isInt({ min: 1 }).toInt(),
    query('limit').optional().isInt({ min: 1, max: 50 }).toInt(),
    query('sort').optional(),
  ],
  validate,
  asyncHandler(async (req, res) => {
    const {
      industry,
      state,
      city,
      search,
      page = 1,
      limit = 20,
      sort = 'rating',
    } = req.query;

    const where = {
      role: { in: ['SELLER', 'BOTH'] },
    };

    if (industry) {
      where.industries = { has: industry };
    }

    if (state) {
      where.state = state.toUpperCase();
    }

    if (city) {
      where.city = { contains: city, mode: 'insensitive' };
    }

    if (search) {
      where.OR = [
        { businessName: { contains: search, mode: 'insensitive' } },
        { displayName: { contains: search, mode: 'insensitive' } },
        { bio: { contains: search, mode: 'insensitive' } },
      ];
    }

    // Build orderBy
    let orderBy = {};
    switch (sort) {
      case 'reviews':
        orderBy = { reviewCount: 'desc' };
        break;
      case 'newest':
        orderBy = { createdAt: 'desc' };
        break;
      case 'name':
        orderBy = { businessName: 'asc' };
        break;
      case 'rating':
      default:
        orderBy = [{ rating: 'desc' }, { reviewCount: 'desc' }];
    }

    const [sellers, total] = await Promise.all([
      prisma.user.findMany({
        where,
        orderBy,
        skip: (page - 1) * limit,
        take: limit,
        select: {
          id: true,
          businessName: true,
          displayName: true,
          bio: true,
          avatar: true,
          city: true,
          state: true,
          industries: true,
          rating: true,
          reviewCount: true,
          completedOrders: true,
          createdAt: true,
          _count: {
            select: {
              products: { where: { status: 'APPROVED' } },
              portfolioItems: true,
            },
          },
        },
      }),
      prisma.user.count({ where }),
    ]);

    res.json({
      success: true,
      sellers,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit),
      },
    });
  })
);

/**
 * GET /api/sellers/me/dashboard
 * Get seller dashboard data (authenticated seller only)
 * NOTE: This route MUST be defined before /:id to avoid matching "me" as a UUID
 */
router.get(
  '/me/dashboard',
  authenticate,
  requireSeller,
  asyncHandler(async (req, res) => {
    const sellerId = req.user.id;

    // Get various stats in parallel
    const [
      productStats,
      recentOrders,
      recentReviews,
      orderStats,
      viewStats,
    ] = await Promise.all([
      // Product counts by status
      prisma.product.groupBy({
        by: ['status'],
        where: { sellerId },
        _count: true,
      }),

      // Recent orders
      prisma.order.findMany({
        where: { sellerId },
        orderBy: { createdAt: 'desc' },
        take: 5,
        include: {
          buyer: {
            select: {
              id: true,
              displayName: true,
              avatar: true,
            },
          },
          items: {
            include: {
              product: {
                select: {
                  id: true,
                  name: true,
                  images: true,
                },
              },
            },
          },
        },
      }),

      // Recent reviews
      prisma.review.findMany({
        where: { sellerId },
        orderBy: { createdAt: 'desc' },
        take: 5,
        include: {
          buyer: {
            select: {
              id: true,
              displayName: true,
              avatar: true,
            },
          },
          product: {
            select: {
              id: true,
              name: true,
            },
          },
        },
      }),

      // Order stats
      prisma.order.aggregate({
        where: {
          sellerId,
          status: 'COMPLETED',
        },
        _sum: { total: true },
        _count: true,
      }),

      // Total views
      prisma.product.aggregate({
        where: { sellerId },
        _sum: { viewCount: true },
      }),
    ]);

    // Calculate pending actions
    const pendingReviews = recentReviews.filter((r) => !r.sellerResponse).length;
    const pendingOrders = await prisma.order.count({
      where: {
        sellerId,
        status: { in: ['PENDING', 'CONFIRMED'] },
      },
    });

    res.json({
      success: true,
      dashboard: {
        stats: {
          totalProducts: productStats.reduce((acc, p) => acc + p._count, 0),
          activeProducts: productStats.find((p) => p.status === 'APPROVED')?._count || 0,
          pendingProducts: productStats.find((p) => p.status === 'PENDING')?._count || 0,
          totalRevenue: orderStats._sum.total || 0,
          completedOrders: orderStats._count,
          totalViews: viewStats._sum.viewCount || 0,
        },
        pendingActions: {
          reviewsToRespond: pendingReviews,
          ordersToProcess: pendingOrders,
        },
        recentOrders,
        recentReviews,
      },
    });
  })
);

/**
 * GET /api/sellers/me/products
 * Get authenticated seller's products (all statuses)
 * NOTE: This route MUST be defined before /:id to avoid matching "me" as a UUID
 */
router.get(
  '/me/products',
  authenticate,
  requireSeller,
  [
    query('status').optional(),
    query('page').optional().isInt({ min: 1 }).toInt(),
    query('limit').optional().isInt({ min: 1, max: 50 }).toInt(),
  ],
  validate,
  asyncHandler(async (req, res) => {
    const { status, page = 1, limit = 20 } = req.query;

    const where = {
      sellerId: req.user.id,
    };

    if (status) {
      where.status = status;
    }

    const [products, total] = await Promise.all([
      prisma.product.findMany({
        where,
        orderBy: { createdAt: 'desc' },
        skip: (page - 1) * limit,
        take: limit,
        include: {
          _count: {
            select: {
              reviews: true,
              favorites: true,
              orderItems: true,
            },
          },
        },
      }),
      prisma.product.count({ where }),
    ]);

    res.json({
      success: true,
      products,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit),
      },
    });
  })
);

/**
 * GET /api/sellers/:id
 * Get seller profile
 */
router.get(
  '/:id',
  optionalAuth,
  [param('id').isUUID()],
  validate,
  asyncHandler(async (req, res) => {
    const { id } = req.params;

    const seller = await prisma.user.findUnique({
      where: { id },
      select: {
        id: true,
        businessName: true,
        displayName: true,
        bio: true,
        avatar: true,
        coverPhoto: true,
        city: true,
        state: true,
        industries: true,
        website: true,
        socialLinks: true,
        rating: true,
        reviewCount: true,
        responseTime: true,
        completedOrders: true,
        createdAt: true,
        licenses: {
          where: { verified: true },
          select: {
            type: true,
            jurisdiction: true,
            verified: true,
          },
        },
        _count: {
          select: {
            products: { where: { status: 'APPROVED' } },
            portfolioItems: true,
            reviewsReceived: true,
          },
        },
      },
    });

    if (!seller || (seller.role !== 'SELLER' && seller.role !== 'BOTH')) {
      return res.status(404).json({
        success: false,
        error: 'Seller not found',
      });
    }

    res.json({
      success: true,
      seller,
    });
  })
);

/**
 * GET /api/sellers/:id/products
 * Get seller's products
 */
router.get(
  '/:id/products',
  [
    param('id').isUUID(),
    query('status').optional(),
    query('industry').optional(),
    query('page').optional().isInt({ min: 1 }).toInt(),
    query('limit').optional().isInt({ min: 1, max: 50 }).toInt(),
  ],
  validate,
  asyncHandler(async (req, res) => {
    const { id } = req.params;
    const {
      status = 'APPROVED',
      industry,
      page = 1,
      limit = 20,
    } = req.query;

    const where = {
      sellerId: id,
      status: status === 'all' ? undefined : status,
    };

    if (industry) {
      where.industry = industry;
    }

    const [products, total] = await Promise.all([
      prisma.product.findMany({
        where,
        orderBy: { createdAt: 'desc' },
        skip: (page - 1) * limit,
        take: limit,
        include: {
          _count: {
            select: {
              reviews: true,
              favorites: true,
            },
          },
        },
      }),
      prisma.product.count({ where }),
    ]);

    res.json({
      success: true,
      products,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit),
      },
    });
  })
);

/**
 * GET /api/sellers/:id/reviews
 * Get seller reviews
 */
router.get(
  '/:id/reviews',
  [
    param('id').isUUID(),
    query('page').optional().isInt({ min: 1 }).toInt(),
    query('limit').optional().isInt({ min: 1, max: 50 }).toInt(),
    query('sort').optional(),
  ],
  validate,
  asyncHandler(async (req, res) => {
    const { id } = req.params;
    const { page = 1, limit = 10, sort = 'newest' } = req.query;

    let orderBy = {};
    switch (sort) {
      case 'highest':
        orderBy = { rating: 'desc' };
        break;
      case 'lowest':
        orderBy = { rating: 'asc' };
        break;
      case 'helpful':
        orderBy = { helpfulVotes: 'desc' };
        break;
      case 'newest':
      default:
        orderBy = { createdAt: 'desc' };
    }

    const where = {
      sellerId: id,
      type: 'SELLER',
    };

    const [reviews, total] = await Promise.all([
      prisma.review.findMany({
        where,
        orderBy,
        skip: (page - 1) * limit,
        take: limit,
        include: {
          buyer: {
            select: {
              id: true,
              displayName: true,
              avatar: true,
            },
          },
        },
      }),
      prisma.review.count({ where }),
    ]);

    // Calculate stats
    const stats = await prisma.review.aggregate({
      where,
      _avg: { rating: true },
      _count: true,
    });

    const distribution = await prisma.review.groupBy({
      by: ['rating'],
      where,
      _count: true,
    });

    res.json({
      success: true,
      reviews,
      stats: {
        averageRating: stats._avg.rating || 0,
        totalReviews: stats._count,
        distribution: distribution.reduce((acc, d) => {
          acc[d.rating] = d._count;
          return acc;
        }, { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 }),
      },
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit),
      },
    });
  })
);

export default router;
