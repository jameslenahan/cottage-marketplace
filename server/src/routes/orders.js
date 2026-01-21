/**
 * Order Routes
 * Order management for buyers and sellers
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
 * POST /api/orders
 * Create a new order
 */
router.post(
  '/',
  authenticate,
  [
    body('sellerId').isUUID(),
    body('items').isArray({ min: 1 }),
    body('items.*.productId').isUUID(),
    body('items.*.quantity').isInt({ min: 1 }),
    body('fulfillmentType').isIn(['PICKUP', 'DELIVERY', 'SHIPPING']),
    body('deliveryAddress').optional(),
    body('deliveryNotes').optional(),
    body('scheduledDate').optional().isISO8601(),
  ],
  validate,
  asyncHandler(async (req, res) => {
    const {
      sellerId,
      items,
      fulfillmentType,
      deliveryAddress,
      deliveryNotes,
      scheduledDate,
    } = req.body;

    // Verify all products exist and belong to the seller
    const productIds = items.map((i) => i.productId);
    const products = await prisma.product.findMany({
      where: {
        id: { in: productIds },
        sellerId,
        status: 'APPROVED',
      },
    });

    if (products.length !== productIds.length) {
      return res.status(400).json({
        success: false,
        error: 'One or more products not found or not available',
      });
    }

    // Calculate totals
    const productMap = new Map(products.map((p) => [p.id, p]));
    let subtotal = 0;

    const orderItems = items.map((item) => {
      const product = productMap.get(item.productId);
      const itemTotal = product.price * item.quantity;
      subtotal += itemTotal;

      return {
        productId: item.productId,
        quantity: item.quantity,
        unitPrice: product.price,
        total: itemTotal,
        notes: item.notes,
      };
    });

    // Calculate delivery fee (simple flat rate for now)
    const deliveryFee = fulfillmentType === 'DELIVERY' ? 5.00 : 0;
    const total = subtotal + deliveryFee;

    // Create order
    const order = await prisma.order.create({
      data: {
        buyerId: req.user.id,
        sellerId,
        status: 'PENDING',
        subtotal,
        deliveryFee,
        total,
        fulfillmentType,
        deliveryAddress,
        deliveryNotes,
        scheduledDate: scheduledDate ? new Date(scheduledDate) : null,
        items: {
          create: orderItems,
        },
      },
      include: {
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
        seller: {
          select: {
            id: true,
            businessName: true,
            displayName: true,
            phone: true,
          },
        },
      },
    });

    res.status(201).json({
      success: true,
      order,
    });
  })
);

/**
 * GET /api/orders
 * Get orders (buyer's orders)
 */
router.get(
  '/',
  authenticate,
  [
    query('status').optional(),
    query('page').optional().isInt({ min: 1 }).toInt(),
    query('limit').optional().isInt({ min: 1, max: 50 }).toInt(),
  ],
  validate,
  asyncHandler(async (req, res) => {
    const { status, page = 1, limit = 20 } = req.query;

    const where = { buyerId: req.user.id };
    if (status) {
      where.status = status;
    }

    const [orders, total] = await Promise.all([
      prisma.order.findMany({
        where,
        orderBy: { createdAt: 'desc' },
        skip: (page - 1) * limit,
        take: limit,
        include: {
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
          seller: {
            select: {
              id: true,
              businessName: true,
              displayName: true,
              city: true,
              state: true,
            },
          },
        },
      }),
      prisma.order.count({ where }),
    ]);

    res.json({
      success: true,
      orders,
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
 * GET /api/orders/sales
 * Get sales (seller's received orders)
 */
router.get(
  '/sales',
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

    const where = { sellerId: req.user.id };
    if (status) {
      where.status = status;
    }

    const [orders, total] = await Promise.all([
      prisma.order.findMany({
        where,
        orderBy: { createdAt: 'desc' },
        skip: (page - 1) * limit,
        take: limit,
        include: {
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
          buyer: {
            select: {
              id: true,
              displayName: true,
              phone: true,
            },
          },
        },
      }),
      prisma.order.count({ where }),
    ]);

    res.json({
      success: true,
      orders,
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
 * GET /api/orders/:id
 * Get order details
 */
router.get(
  '/:id',
  authenticate,
  [param('id').isUUID()],
  validate,
  asyncHandler(async (req, res) => {
    const { id } = req.params;

    const order = await prisma.order.findUnique({
      where: { id },
      include: {
        items: {
          include: {
            product: {
              select: {
                id: true,
                name: true,
                images: true,
                industry: true,
              },
            },
          },
        },
        buyer: {
          select: {
            id: true,
            displayName: true,
            phone: true,
          },
        },
        seller: {
          select: {
            id: true,
            businessName: true,
            displayName: true,
            phone: true,
            address: true,
            city: true,
            state: true,
          },
        },
        messages: {
          orderBy: { createdAt: 'asc' },
        },
      },
    });

    if (!order) {
      return res.status(404).json({
        success: false,
        error: 'Order not found',
      });
    }

    // Verify access
    if (order.buyerId !== req.user.id && order.sellerId !== req.user.id) {
      return res.status(403).json({
        success: false,
        error: 'Not authorized to view this order',
      });
    }

    res.json({
      success: true,
      order,
    });
  })
);

/**
 * PATCH /api/orders/:id/status
 * Update order status (seller only for most statuses)
 */
router.patch(
  '/:id/status',
  authenticate,
  [
    param('id').isUUID(),
    body('status').isIn([
      'CONFIRMED',
      'PREPARING',
      'READY',
      'OUT_FOR_DELIVERY',
      'COMPLETED',
      'CANCELLED',
    ]),
  ],
  validate,
  asyncHandler(async (req, res) => {
    const { id } = req.params;
    const { status } = req.body;

    const order = await prisma.order.findUnique({
      where: { id },
    });

    if (!order) {
      return res.status(404).json({
        success: false,
        error: 'Order not found',
      });
    }

    // Check authorization
    const isSeller = order.sellerId === req.user.id;
    const isBuyer = order.buyerId === req.user.id;

    // Buyer can only cancel pending orders
    if (isBuyer && !isSeller) {
      if (status !== 'CANCELLED' || order.status !== 'PENDING') {
        return res.status(403).json({
          success: false,
          error: 'Buyers can only cancel pending orders',
        });
      }
    }

    // Seller can update most statuses
    if (!isSeller && !isBuyer) {
      return res.status(403).json({
        success: false,
        error: 'Not authorized to update this order',
      });
    }

    const updateData = { status };
    if (status === 'COMPLETED') {
      updateData.completedAt = new Date();

      // Increment seller's completed orders
      await prisma.user.update({
        where: { id: order.sellerId },
        data: { completedOrders: { increment: 1 } },
      });
    }

    const updatedOrder = await prisma.order.update({
      where: { id },
      data: updateData,
      include: {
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
    });

    res.json({
      success: true,
      order: updatedOrder,
    });
  })
);

/**
 * POST /api/orders/:id/messages
 * Send a message on an order
 */
router.post(
  '/:id/messages',
  authenticate,
  [
    param('id').isUUID(),
    body('message').notEmpty().trim(),
  ],
  validate,
  asyncHandler(async (req, res) => {
    const { id } = req.params;
    const { message } = req.body;

    const order = await prisma.order.findUnique({
      where: { id },
    });

    if (!order) {
      return res.status(404).json({
        success: false,
        error: 'Order not found',
      });
    }

    // Verify access
    if (order.buyerId !== req.user.id && order.sellerId !== req.user.id) {
      return res.status(403).json({
        success: false,
        error: 'Not authorized to message on this order',
      });
    }

    const orderMessage = await prisma.orderMessage.create({
      data: {
        orderId: id,
        senderId: req.user.id,
        message,
      },
    });

    res.status(201).json({
      success: true,
      message: orderMessage,
    });
  })
);

/**
 * GET /api/orders/:id/messages
 * Get messages for an order
 */
router.get(
  '/:id/messages',
  authenticate,
  [param('id').isUUID()],
  validate,
  asyncHandler(async (req, res) => {
    const { id } = req.params;

    const order = await prisma.order.findUnique({
      where: { id },
    });

    if (!order) {
      return res.status(404).json({
        success: false,
        error: 'Order not found',
      });
    }

    // Verify access
    if (order.buyerId !== req.user.id && order.sellerId !== req.user.id) {
      return res.status(403).json({
        success: false,
        error: 'Not authorized',
      });
    }

    const messages = await prisma.orderMessage.findMany({
      where: { orderId: id },
      orderBy: { createdAt: 'asc' },
    });

    // Mark messages as read
    await prisma.orderMessage.updateMany({
      where: {
        orderId: id,
        senderId: { not: req.user.id },
        read: false,
      },
      data: { read: true },
    });

    res.json({
      success: true,
      messages,
    });
  })
);

export default router;
