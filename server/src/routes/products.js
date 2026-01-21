/**
 * Product Routes
 * CRUD operations for products with compliance validation
 */

import { Router } from 'express';
import { body, query, param } from 'express-validator';
import { PrismaClient } from '@prisma/client';
import { validate } from '../middleware/validate.js';
import { authenticate, optionalAuth, requireSeller } from '../middleware/auth.js';
import { asyncHandler } from '../middleware/errorHandler.js';
import { complianceEngine } from '../services/compliance/ComplianceEngine.js';

const router = Router();
const prisma = new PrismaClient();

/**
 * POST /api/products/submit
 * Submit a new product for compliance validation
 */
router.post(
  '/submit',
  authenticate,
  requireSeller,
  [
    body('name').notEmpty().trim(),
    body('industry').notEmpty(),
    body('price').isFloat({ min: 0 }),
    body('description').optional().trim(),
    body('category').optional().trim(),
    body('details').optional().isObject(),
    body('images').optional().isArray(),
    body('localPickup').optional().isBoolean(),
    body('delivery').optional().isBoolean(),
    body('deliveryRadius').optional().isInt({ min: 1 }),
    body('madeToOrder').optional().isBoolean(),
    body('quantity').optional().isInt({ min: 0 }),
  ],
  validate,
  asyncHandler(async (req, res) => {
    const {
      name,
      industry,
      price,
      description,
      category,
      subcategory,
      details,
      images,
      tags,
      localPickup = true,
      delivery = false,
      deliveryRadius,
      shippingAvailable = false,
      madeToOrder = false,
      quantity,
      leadTimeDays,
    } = req.body;

    // Get seller's jurisdiction (state)
    const seller = await prisma.user.findUnique({
      where: { id: req.user.id },
      include: { licenses: true },
    });

    const jurisdiction = seller.state || 'CT'; // Default to CT if no state

    // Run compliance validation
    const validation = await complianceEngine.validate({
      industry,
      jurisdiction,
      product: {
        name,
        category,
        description,
        price,
        details: details || {},
      },
      seller: {
        businessName: seller.businessName,
        city: seller.city,
        state: seller.state,
        licenses: seller.licenses,
      },
    });

    // Determine product status based on validation
    let status = 'PENDING';
    if (validation.success) {
      if (validation.decision === 'APPROVED') {
        status = 'APPROVED';
      } else if (validation.decision === 'REJECTED') {
        status = 'REJECTED';
      } else {
        status = 'NEEDS_CHANGES';
      }
    }

    // Create the product
    const product = await prisma.product.create({
      data: {
        sellerId: req.user.id,
        name,
        description,
        price,
        images: images || [],
        industry,
        category,
        subcategory,
        tags: tags || [],
        details: details || {},
        status,
        compliance: validation,
        jurisdiction,
        disclosures: validation.generatedDisclosures
          ? Object.values(validation.generatedDisclosures).filter(Boolean)
          : [],
        localPickup,
        delivery,
        deliveryRadius,
        shippingAvailable,
        madeToOrder,
        quantity,
        leadTimeDays,
        availability: madeToOrder ? 'MADE_TO_ORDER' : 'AVAILABLE',
      },
      include: {
        seller: {
          select: {
            id: true,
            businessName: true,
            displayName: true,
            city: true,
            state: true,
            rating: true,
          },
        },
      },
    });

    res.status(201).json({
      success: true,
      product,
      validation,
    });
  })
);

/**
 * GET /api/products
 * List products with filters
 */
router.get(
  '/',
  optionalAuth,
  [
    query('industry').optional(),
    query('category').optional(),
    query('state').optional(),
    query('city').optional(),
    query('search').optional(),
    query('minPrice').optional().isFloat({ min: 0 }),
    query('maxPrice').optional().isFloat({ min: 0 }),
    query('sellerId').optional().isUUID(),
    query('status').optional(),
    query('page').optional().isInt({ min: 1 }).toInt(),
    query('limit').optional().isInt({ min: 1, max: 100 }).toInt(),
    query('sort').optional(),
  ],
  validate,
  asyncHandler(async (req, res) => {
    const {
      industry,
      category,
      state,
      city,
      search,
      minPrice,
      maxPrice,
      sellerId,
      status = 'APPROVED',
      page = 1,
      limit = 20,
      sort = 'newest',
    } = req.query;

    // Build where clause
    const where = {
      status: status === 'all' ? undefined : status,
    };

    if (industry) where.industry = industry;
    if (category) where.category = category;
    if (sellerId) where.sellerId = sellerId;

    if (minPrice || maxPrice) {
      where.price = {};
      if (minPrice) where.price.gte = parseFloat(minPrice);
      if (maxPrice) where.price.lte = parseFloat(maxPrice);
    }

    if (state || city) {
      where.seller = {};
      if (state) where.seller.state = state.toUpperCase();
      if (city) where.seller.city = { contains: city, mode: 'insensitive' };
    }

    if (search) {
      where.OR = [
        { name: { contains: search, mode: 'insensitive' } },
        { description: { contains: search, mode: 'insensitive' } },
        { tags: { has: search.toLowerCase() } },
      ];
    }

    // Build orderBy
    let orderBy = {};
    switch (sort) {
      case 'price_low':
        orderBy = { price: 'asc' };
        break;
      case 'price_high':
        orderBy = { price: 'desc' };
        break;
      case 'popular':
        orderBy = { favoriteCount: 'desc' };
        break;
      case 'rating':
        orderBy = { seller: { rating: 'desc' } };
        break;
      case 'newest':
      default:
        orderBy = { createdAt: 'desc' };
    }

    // Get products
    const [products, total] = await Promise.all([
      prisma.product.findMany({
        where,
        orderBy,
        skip: (page - 1) * limit,
        take: limit,
        include: {
          seller: {
            select: {
              id: true,
              businessName: true,
              displayName: true,
              city: true,
              state: true,
              rating: true,
              reviewCount: true,
            },
          },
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
 * GET /api/products/:id
 * Get single product by ID
 */
router.get(
  '/:id',
  optionalAuth,
  [param('id').isUUID()],
  validate,
  asyncHandler(async (req, res) => {
    const { id } = req.params;

    const product = await prisma.product.findUnique({
      where: { id },
      include: {
        seller: {
          select: {
            id: true,
            businessName: true,
            displayName: true,
            bio: true,
            avatar: true,
            city: true,
            state: true,
            rating: true,
            reviewCount: true,
            responseTime: true,
            completedOrders: true,
            industries: true,
            createdAt: true,
          },
        },
        reviews: {
          where: { type: 'PRODUCT' },
          take: 5,
          orderBy: { createdAt: 'desc' },
          include: {
            buyer: {
              select: {
                id: true,
                displayName: true,
                avatar: true,
              },
            },
          },
        },
        _count: {
          select: {
            reviews: true,
            favorites: true,
          },
        },
      },
    });

    if (!product) {
      return res.status(404).json({
        success: false,
        error: 'Product not found',
      });
    }

    // Increment view count
    await prisma.product.update({
      where: { id },
      data: { viewCount: { increment: 1 } },
    });

    // Check if user has favorited
    let isFavorited = false;
    if (req.user) {
      const favorite = await prisma.favorite.findUnique({
        where: {
          userId_productId: {
            userId: req.user.id,
            productId: id,
          },
        },
      });
      isFavorited = !!favorite;
    }

    res.json({
      success: true,
      product: {
        ...product,
        isFavorited,
      },
    });
  })
);

/**
 * PATCH /api/products/:id
 * Update a product
 */
router.patch(
  '/:id',
  authenticate,
  requireSeller,
  [
    param('id').isUUID(),
    body('name').optional().trim(),
    body('description').optional().trim(),
    body('price').optional().isFloat({ min: 0 }),
    body('images').optional().isArray(),
    body('details').optional().isObject(),
    body('availability').optional(),
    body('quantity').optional().isInt({ min: 0 }),
  ],
  validate,
  asyncHandler(async (req, res) => {
    const { id } = req.params;

    // Verify ownership
    const existing = await prisma.product.findUnique({
      where: { id },
    });

    if (!existing) {
      return res.status(404).json({
        success: false,
        error: 'Product not found',
      });
    }

    if (existing.sellerId !== req.user.id) {
      return res.status(403).json({
        success: false,
        error: 'Not authorized to update this product',
      });
    }

    const allowedFields = [
      'name',
      'description',
      'price',
      'images',
      'category',
      'subcategory',
      'tags',
      'details',
      'availability',
      'quantity',
      'madeToOrder',
      'leadTimeDays',
      'localPickup',
      'delivery',
      'deliveryRadius',
      'shippingAvailable',
    ];

    const updateData = {};
    allowedFields.forEach((field) => {
      if (req.body[field] !== undefined) {
        updateData[field] = req.body[field];
      }
    });

    const product = await prisma.product.update({
      where: { id },
      data: updateData,
      include: {
        seller: {
          select: {
            id: true,
            businessName: true,
            city: true,
            state: true,
          },
        },
      },
    });

    res.json({
      success: true,
      product,
    });
  })
);

/**
 * POST /api/products/:id/resubmit
 * Resubmit product for compliance validation after changes
 */
router.post(
  '/:id/resubmit',
  authenticate,
  requireSeller,
  [param('id').isUUID()],
  validate,
  asyncHandler(async (req, res) => {
    const { id } = req.params;

    const product = await prisma.product.findUnique({
      where: { id },
      include: {
        seller: {
          include: { licenses: true },
        },
      },
    });

    if (!product) {
      return res.status(404).json({
        success: false,
        error: 'Product not found',
      });
    }

    if (product.sellerId !== req.user.id) {
      return res.status(403).json({
        success: false,
        error: 'Not authorized',
      });
    }

    // Re-run compliance validation
    const validation = await complianceEngine.validate({
      industry: product.industry,
      jurisdiction: product.jurisdiction,
      product: {
        name: product.name,
        category: product.category,
        description: product.description,
        price: product.price,
        details: product.details || {},
      },
      seller: {
        businessName: product.seller.businessName,
        city: product.seller.city,
        state: product.seller.state,
        licenses: product.seller.licenses,
      },
    });

    // Update status based on validation
    let status = 'PENDING';
    if (validation.success) {
      if (validation.decision === 'APPROVED') {
        status = 'APPROVED';
      } else if (validation.decision === 'REJECTED') {
        status = 'REJECTED';
      } else {
        status = 'NEEDS_CHANGES';
      }
    }

    const updatedProduct = await prisma.product.update({
      where: { id },
      data: {
        status,
        compliance: validation,
        disclosures: validation.generatedDisclosures
          ? Object.values(validation.generatedDisclosures).filter(Boolean)
          : product.disclosures,
      },
    });

    res.json({
      success: true,
      product: updatedProduct,
      validation,
    });
  })
);

/**
 * DELETE /api/products/:id
 * Delete/archive a product
 */
router.delete(
  '/:id',
  authenticate,
  requireSeller,
  [param('id').isUUID()],
  validate,
  asyncHandler(async (req, res) => {
    const { id } = req.params;

    const product = await prisma.product.findUnique({
      where: { id },
    });

    if (!product) {
      return res.status(404).json({
        success: false,
        error: 'Product not found',
      });
    }

    if (product.sellerId !== req.user.id) {
      return res.status(403).json({
        success: false,
        error: 'Not authorized',
      });
    }

    // Archive instead of hard delete
    await prisma.product.update({
      where: { id },
      data: { status: 'ARCHIVED' },
    });

    res.json({
      success: true,
      message: 'Product archived',
    });
  })
);

/**
 * POST /api/products/:id/favorite
 * Toggle favorite on a product
 */
router.post(
  '/:id/favorite',
  authenticate,
  [param('id').isUUID()],
  validate,
  asyncHandler(async (req, res) => {
    const { id } = req.params;

    // Check if product exists
    const product = await prisma.product.findUnique({
      where: { id },
    });

    if (!product) {
      return res.status(404).json({
        success: false,
        error: 'Product not found',
      });
    }

    // Check if already favorited
    const existing = await prisma.favorite.findUnique({
      where: {
        userId_productId: {
          userId: req.user.id,
          productId: id,
        },
      },
    });

    if (existing) {
      // Remove favorite
      await prisma.favorite.delete({
        where: { id: existing.id },
      });

      await prisma.product.update({
        where: { id },
        data: { favoriteCount: { decrement: 1 } },
      });

      return res.json({
        success: true,
        favorited: false,
      });
    }

    // Add favorite
    await prisma.favorite.create({
      data: {
        userId: req.user.id,
        productId: id,
      },
    });

    await prisma.product.update({
      where: { id },
      data: { favoriteCount: { increment: 1 } },
    });

    res.json({
      success: true,
      favorited: true,
    });
  })
);

/**
 * GET /api/products/favorites
 * Get user's favorite products
 */
router.get(
  '/user/favorites',
  authenticate,
  asyncHandler(async (req, res) => {
    const favorites = await prisma.favorite.findMany({
      where: { userId: req.user.id },
      include: {
        product: {
          include: {
            seller: {
              select: {
                id: true,
                businessName: true,
                city: true,
                state: true,
                rating: true,
              },
            },
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    });

    res.json({
      success: true,
      favorites: favorites.map((f) => f.product),
    });
  })
);

export default router;
