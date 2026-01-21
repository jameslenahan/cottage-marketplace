/**
 * Portfolio Routes
 * Seller portfolio/gallery management
 */

import { Router } from 'express';
import { body, query, param } from 'express-validator';
import { PrismaClient } from '@prisma/client';
import { validate } from '../middleware/validate.js';
import { authenticate, requireSeller } from '../middleware/auth.js';
import { asyncHandler } from '../middleware/errorHandler.js';

const router = Router();
const prisma = new PrismaClient();

/**
 * GET /api/portfolio/seller/:sellerId
 * Get seller's portfolio items
 */
router.get(
  '/seller/:sellerId',
  [
    param('sellerId').isUUID(),
    query('industry').optional(),
    query('featured').optional().isBoolean(),
    query('page').optional().isInt({ min: 1 }).toInt(),
    query('limit').optional().isInt({ min: 1, max: 50 }).toInt(),
  ],
  validate,
  asyncHandler(async (req, res) => {
    const { sellerId } = req.params;
    const { industry, featured, page = 1, limit = 20 } = req.query;

    const where = { sellerId };

    if (industry) {
      where.industry = industry;
    }

    if (featured !== undefined) {
      where.featured = featured === 'true';
    }

    const [items, total] = await Promise.all([
      prisma.portfolioItem.findMany({
        where,
        orderBy: [{ featured: 'desc' }, { displayOrder: 'asc' }, { createdAt: 'desc' }],
        skip: (page - 1) * limit,
        take: limit,
      }),
      prisma.portfolioItem.count({ where }),
    ]);

    res.json({
      success: true,
      items,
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
 * GET /api/portfolio/:id
 * Get single portfolio item
 */
router.get(
  '/:id',
  [param('id').isUUID()],
  validate,
  asyncHandler(async (req, res) => {
    const { id } = req.params;

    const item = await prisma.portfolioItem.findUnique({
      where: { id },
      include: {
        seller: {
          select: {
            id: true,
            businessName: true,
            displayName: true,
            avatar: true,
            city: true,
            state: true,
          },
        },
      },
    });

    if (!item) {
      return res.status(404).json({
        success: false,
        error: 'Portfolio item not found',
      });
    }

    // Increment view count
    await prisma.portfolioItem.update({
      where: { id },
      data: { viewCount: { increment: 1 } },
    });

    res.json({
      success: true,
      item,
    });
  })
);

/**
 * POST /api/portfolio
 * Create a new portfolio item
 */
router.post(
  '/',
  authenticate,
  requireSeller,
  [
    body('title').notEmpty().trim(),
    body('description').optional().trim(),
    body('images').isArray({ min: 1 }),
    body('industry').optional().trim(),
    body('category').optional().trim(),
    body('tags').optional().isArray(),
    body('featured').optional().isBoolean(),
  ],
  validate,
  asyncHandler(async (req, res) => {
    const { title, description, images, industry, category, tags, featured } = req.body;

    // Get current max display order
    const maxOrder = await prisma.portfolioItem.findFirst({
      where: { sellerId: req.user.id },
      orderBy: { displayOrder: 'desc' },
      select: { displayOrder: true },
    });

    const item = await prisma.portfolioItem.create({
      data: {
        sellerId: req.user.id,
        title,
        description,
        images,
        industry,
        category,
        tags: tags || [],
        featured: featured || false,
        displayOrder: (maxOrder?.displayOrder || 0) + 1,
      },
    });

    res.status(201).json({
      success: true,
      item,
    });
  })
);

/**
 * PATCH /api/portfolio/:id
 * Update a portfolio item
 */
router.patch(
  '/:id',
  authenticate,
  requireSeller,
  [
    param('id').isUUID(),
    body('title').optional().trim(),
    body('description').optional().trim(),
    body('images').optional().isArray({ min: 1 }),
    body('industry').optional().trim(),
    body('category').optional().trim(),
    body('tags').optional().isArray(),
    body('featured').optional().isBoolean(),
  ],
  validate,
  asyncHandler(async (req, res) => {
    const { id } = req.params;

    const item = await prisma.portfolioItem.findUnique({
      where: { id },
    });

    if (!item) {
      return res.status(404).json({
        success: false,
        error: 'Portfolio item not found',
      });
    }

    if (item.sellerId !== req.user.id) {
      return res.status(403).json({
        success: false,
        error: 'Not authorized to update this item',
      });
    }

    const { title, description, images, industry, category, tags, featured } = req.body;

    const updatedItem = await prisma.portfolioItem.update({
      where: { id },
      data: {
        title,
        description,
        images,
        industry,
        category,
        tags,
        featured,
      },
    });

    res.json({
      success: true,
      item: updatedItem,
    });
  })
);

/**
 * DELETE /api/portfolio/:id
 * Delete a portfolio item
 */
router.delete(
  '/:id',
  authenticate,
  requireSeller,
  [param('id').isUUID()],
  validate,
  asyncHandler(async (req, res) => {
    const { id } = req.params;

    const item = await prisma.portfolioItem.findUnique({
      where: { id },
    });

    if (!item) {
      return res.status(404).json({
        success: false,
        error: 'Portfolio item not found',
      });
    }

    if (item.sellerId !== req.user.id) {
      return res.status(403).json({
        success: false,
        error: 'Not authorized to delete this item',
      });
    }

    await prisma.portfolioItem.delete({
      where: { id },
    });

    res.json({
      success: true,
      message: 'Portfolio item deleted',
    });
  })
);

/**
 * POST /api/portfolio/seller/:sellerId/reorder
 * Reorder portfolio items
 */
router.post(
  '/reorder',
  authenticate,
  requireSeller,
  [
    body('items').isArray(),
    body('items.*.id').isUUID(),
    body('items.*.displayOrder').isInt({ min: 0 }),
    body('items.*.featured').optional().isBoolean(),
  ],
  validate,
  asyncHandler(async (req, res) => {
    const { items } = req.body;

    // Verify all items belong to this seller
    const itemIds = items.map((i) => i.id);
    const existingItems = await prisma.portfolioItem.findMany({
      where: {
        id: { in: itemIds },
        sellerId: req.user.id,
      },
    });

    if (existingItems.length !== items.length) {
      return res.status(403).json({
        success: false,
        error: 'Some items do not belong to you',
      });
    }

    // Update all items
    await Promise.all(
      items.map((item) =>
        prisma.portfolioItem.update({
          where: { id: item.id },
          data: {
            displayOrder: item.displayOrder,
            featured: item.featured,
          },
        })
      )
    );

    res.json({
      success: true,
      message: 'Portfolio reordered',
    });
  })
);

/**
 * GET /api/portfolio/me
 * Get authenticated seller's portfolio items
 */
router.get(
  '/me/items',
  authenticate,
  requireSeller,
  [
    query('page').optional().isInt({ min: 1 }).toInt(),
    query('limit').optional().isInt({ min: 1, max: 50 }).toInt(),
  ],
  validate,
  asyncHandler(async (req, res) => {
    const { page = 1, limit = 20 } = req.query;

    const where = { sellerId: req.user.id };

    const [items, total] = await Promise.all([
      prisma.portfolioItem.findMany({
        where,
        orderBy: [{ featured: 'desc' }, { displayOrder: 'asc' }, { createdAt: 'desc' }],
        skip: (page - 1) * limit,
        take: limit,
      }),
      prisma.portfolioItem.count({ where }),
    ]);

    res.json({
      success: true,
      items,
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
