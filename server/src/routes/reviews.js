/**
 * Review Routes
 * Product and seller reviews
 */

import { Router } from 'express';
import { body, query, param } from 'express-validator';
import { PrismaClient } from '@prisma/client';
import { validate } from '../middleware/validate.js';
import { authenticate, optionalAuth } from '../middleware/auth.js';
import { asyncHandler } from '../middleware/errorHandler.js';

const router = Router();
const prisma = new PrismaClient();

/**
 * GET /api/reviews/product/:productId
 * Get reviews for a product
 */
router.get(
  '/product/:productId',
  [
    param('productId').isUUID(),
    query('page').optional().isInt({ min: 1 }).toInt(),
    query('limit').optional().isInt({ min: 1, max: 50 }).toInt(),
    query('sort').optional(),
  ],
  validate,
  asyncHandler(async (req, res) => {
    const { productId } = req.params;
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
      productId,
      type: 'PRODUCT',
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

    const verifiedCount = await prisma.review.count({
      where: { ...where, verifiedPurchase: true },
    });

    const withPhotosCount = await prisma.review.count({
      where: {
        ...where,
        images: { isEmpty: false },
      },
    });

    res.json({
      success: true,
      reviews,
      stats: {
        averageRating: Math.round((stats._avg.rating || 0) * 10) / 10,
        totalReviews: stats._count,
        verifiedPurchases: verifiedCount,
        withPhotos: withPhotosCount,
        distribution: distribution.reduce(
          (acc, d) => {
            acc[d.rating] = d._count;
            return acc;
          },
          { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 }
        ),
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

/**
 * GET /api/reviews/seller/:sellerId
 * Get reviews for a seller
 */
router.get(
  '/seller/:sellerId',
  [
    param('sellerId').isUUID(),
    query('page').optional().isInt({ min: 1 }).toInt(),
    query('limit').optional().isInt({ min: 1, max: 50 }).toInt(),
    query('sort').optional(),
  ],
  validate,
  asyncHandler(async (req, res) => {
    const { sellerId } = req.params;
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
      sellerId,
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
        averageRating: Math.round((stats._avg.rating || 0) * 10) / 10,
        totalReviews: stats._count,
        distribution: distribution.reduce(
          (acc, d) => {
            acc[d.rating] = d._count;
            return acc;
          },
          { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 }
        ),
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

/**
 * POST /api/reviews
 * Create a new review
 */
router.post(
  '/',
  authenticate,
  [
    body('type').isIn(['PRODUCT', 'SELLER']),
    body('targetId').isUUID(),
    body('rating').isInt({ min: 1, max: 5 }),
    body('title').optional().trim(),
    body('body').optional().trim(),
    body('images').optional().isArray(),
    body('orderId').optional().isUUID(),
  ],
  validate,
  asyncHandler(async (req, res) => {
    const { type, targetId, rating, title, body, images, orderId } = req.body;

    // Determine if it's a product or seller review
    const isProductReview = type === 'PRODUCT';
    let productId = null;
    let sellerId = null;

    if (isProductReview) {
      // Verify product exists
      const product = await prisma.product.findUnique({
        where: { id: targetId },
      });

      if (!product) {
        return res.status(404).json({
          success: false,
          error: 'Product not found',
        });
      }

      productId = targetId;
      sellerId = product.sellerId;
    } else {
      // Verify seller exists
      const seller = await prisma.user.findUnique({
        where: { id: targetId },
      });

      if (!seller) {
        return res.status(404).json({
          success: false,
          error: 'Seller not found',
        });
      }

      sellerId = targetId;
    }

    // Check if user already reviewed this target
    const existingReview = await prisma.review.findFirst({
      where: {
        buyerId: req.user.id,
        type,
        ...(isProductReview ? { productId: targetId } : { sellerId: targetId }),
      },
    });

    if (existingReview) {
      return res.status(409).json({
        success: false,
        error: 'You have already reviewed this ' + type.toLowerCase(),
      });
    }

    // Check if verified purchase
    let verifiedPurchase = false;
    if (orderId) {
      const order = await prisma.order.findFirst({
        where: {
          id: orderId,
          buyerId: req.user.id,
          sellerId,
          status: 'COMPLETED',
        },
      });
      verifiedPurchase = !!order;
    }

    // Create review
    const review = await prisma.review.create({
      data: {
        type,
        productId,
        sellerId,
        buyerId: req.user.id,
        orderId,
        rating,
        title,
        body,
        images: images || [],
        verifiedPurchase,
      },
      include: {
        buyer: {
          select: {
            id: true,
            displayName: true,
            avatar: true,
          },
        },
      },
    });

    // Update aggregated ratings
    if (isProductReview) {
      await updateProductRating(productId);
    }
    await updateSellerRating(sellerId);

    res.status(201).json({
      success: true,
      review,
    });
  })
);

/**
 * PATCH /api/reviews/:id
 * Update a review
 */
router.patch(
  '/:id',
  authenticate,
  [
    param('id').isUUID(),
    body('rating').optional().isInt({ min: 1, max: 5 }),
    body('title').optional().trim(),
    body('body').optional().trim(),
    body('images').optional().isArray(),
  ],
  validate,
  asyncHandler(async (req, res) => {
    const { id } = req.params;

    const review = await prisma.review.findUnique({
      where: { id },
    });

    if (!review) {
      return res.status(404).json({
        success: false,
        error: 'Review not found',
      });
    }

    if (review.buyerId !== req.user.id) {
      return res.status(403).json({
        success: false,
        error: 'Not authorized to edit this review',
      });
    }

    const { rating, title, body, images } = req.body;

    const updatedReview = await prisma.review.update({
      where: { id },
      data: {
        rating,
        title,
        body,
        images,
        edited: true,
      },
      include: {
        buyer: {
          select: {
            id: true,
            displayName: true,
            avatar: true,
          },
        },
      },
    });

    // Update aggregated ratings
    if (review.productId) {
      await updateProductRating(review.productId);
    }
    if (review.sellerId) {
      await updateSellerRating(review.sellerId);
    }

    res.json({
      success: true,
      review: updatedReview,
    });
  })
);

/**
 * POST /api/reviews/:id/response
 * Add seller response to a review
 */
router.post(
  '/:id/response',
  authenticate,
  [
    param('id').isUUID(),
    body('body').notEmpty().trim(),
  ],
  validate,
  asyncHandler(async (req, res) => {
    const { id } = req.params;
    const { body } = req.body;

    const review = await prisma.review.findUnique({
      where: { id },
    });

    if (!review) {
      return res.status(404).json({
        success: false,
        error: 'Review not found',
      });
    }

    // Verify the user is the seller being reviewed
    if (review.sellerId !== req.user.id) {
      return res.status(403).json({
        success: false,
        error: 'Not authorized to respond to this review',
      });
    }

    const updatedReview = await prisma.review.update({
      where: { id },
      data: {
        sellerResponse: body,
        sellerRespondedAt: new Date(),
      },
      include: {
        buyer: {
          select: {
            id: true,
            displayName: true,
            avatar: true,
          },
        },
      },
    });

    res.json({
      success: true,
      review: updatedReview,
    });
  })
);

/**
 * POST /api/reviews/:id/helpful
 * Mark a review as helpful
 */
router.post(
  '/:id/helpful',
  authenticate,
  [param('id').isUUID()],
  validate,
  asyncHandler(async (req, res) => {
    const { id } = req.params;

    const review = await prisma.review.findUnique({
      where: { id },
    });

    if (!review) {
      return res.status(404).json({
        success: false,
        error: 'Review not found',
      });
    }

    // Increment helpful votes
    const updatedReview = await prisma.review.update({
      where: { id },
      data: {
        helpfulVotes: { increment: 1 },
      },
    });

    res.json({
      success: true,
      helpfulVotes: updatedReview.helpfulVotes,
    });
  })
);

/**
 * DELETE /api/reviews/:id
 * Delete a review
 */
router.delete(
  '/:id',
  authenticate,
  [param('id').isUUID()],
  validate,
  asyncHandler(async (req, res) => {
    const { id } = req.params;

    const review = await prisma.review.findUnique({
      where: { id },
    });

    if (!review) {
      return res.status(404).json({
        success: false,
        error: 'Review not found',
      });
    }

    if (review.buyerId !== req.user.id) {
      return res.status(403).json({
        success: false,
        error: 'Not authorized to delete this review',
      });
    }

    await prisma.review.delete({
      where: { id },
    });

    // Update aggregated ratings
    if (review.productId) {
      await updateProductRating(review.productId);
    }
    if (review.sellerId) {
      await updateSellerRating(review.sellerId);
    }

    res.json({
      success: true,
      message: 'Review deleted',
    });
  })
);

/**
 * Helper: Update product's aggregated rating
 */
async function updateProductRating(productId) {
  const stats = await prisma.review.aggregate({
    where: {
      productId,
      type: 'PRODUCT',
    },
    _avg: { rating: true },
    _count: true,
  });

  // Note: Product model doesn't have rating field in schema,
  // but if added, update here
}

/**
 * Helper: Update seller's aggregated rating
 */
async function updateSellerRating(sellerId) {
  const stats = await prisma.review.aggregate({
    where: { sellerId },
    _avg: { rating: true },
    _count: true,
  });

  await prisma.user.update({
    where: { id: sellerId },
    data: {
      rating: stats._avg.rating || 0,
      reviewCount: stats._count,
    },
  });
}

export default router;
