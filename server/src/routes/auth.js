/**
 * Authentication Routes
 * Register, login, profile management
 */

import { Router } from 'express';
import { body } from 'express-validator';
import bcrypt from 'bcryptjs';
import { PrismaClient } from '@prisma/client';
import { validate } from '../middleware/validate.js';
import { authenticate, generateToken, generateRefreshToken } from '../middleware/auth.js';
import { asyncHandler } from '../middleware/errorHandler.js';

const router = Router();
const prisma = new PrismaClient();

/**
 * POST /api/auth/register
 * Register a new user (buyer or seller)
 */
router.post(
  '/register',
  [
    body('email').isEmail().normalizeEmail(),
    body('password').isLength({ min: 8 }).withMessage('Password must be at least 8 characters'),
    body('role').optional().isIn(['BUYER', 'SELLER', 'BOTH']),
    body('businessName').optional().trim(),
    body('displayName').optional().trim(),
    body('city').optional().trim(),
    body('state').optional().isLength({ min: 2, max: 2 }).toUpperCase(),
    body('industries').optional().isArray(),
  ],
  validate,
  asyncHandler(async (req, res) => {
    const {
      email,
      password,
      role = 'BUYER',
      businessName,
      displayName,
      city,
      state,
      industries,
      bio,
      phone,
      address,
      zip,
    } = req.body;

    // Check if user already exists
    const existingUser = await prisma.user.findUnique({
      where: { email },
    });

    if (existingUser) {
      return res.status(409).json({
        success: false,
        error: 'Email already registered',
      });
    }

    // Hash password
    const passwordHash = await bcrypt.hash(password, 12);

    // Create user
    const user = await prisma.user.create({
      data: {
        email,
        passwordHash,
        role,
        businessName,
        displayName: displayName || businessName,
        city,
        state,
        industries: industries || [],
        bio,
        phone,
        address,
        zip,
      },
      select: {
        id: true,
        email: true,
        role: true,
        businessName: true,
        displayName: true,
        city: true,
        state: true,
        industries: true,
        createdAt: true,
      },
    });

    // Generate tokens
    const token = generateToken(user.id);
    const refreshToken = generateRefreshToken(user.id);

    res.status(201).json({
      success: true,
      user,
      token,
      refreshToken,
    });
  })
);

/**
 * POST /api/auth/login
 * Login with email and password
 */
router.post(
  '/login',
  [
    body('email').isEmail().normalizeEmail(),
    body('password').notEmpty(),
  ],
  validate,
  asyncHandler(async (req, res) => {
    const { email, password } = req.body;

    // Find user
    const user = await prisma.user.findUnique({
      where: { email },
    });

    if (!user) {
      return res.status(401).json({
        success: false,
        error: 'Invalid email or password',
      });
    }

    // Verify password
    const isValidPassword = await bcrypt.compare(password, user.passwordHash);

    if (!isValidPassword) {
      return res.status(401).json({
        success: false,
        error: 'Invalid email or password',
      });
    }

    // Generate tokens
    const token = generateToken(user.id);
    const refreshToken = generateRefreshToken(user.id);

    // Return user without password hash
    const { passwordHash, ...userWithoutPassword } = user;

    res.json({
      success: true,
      user: userWithoutPassword,
      token,
      refreshToken,
    });
  })
);

/**
 * POST /api/auth/refresh
 * Refresh access token
 */
router.post(
  '/refresh',
  [body('refreshToken').notEmpty()],
  validate,
  asyncHandler(async (req, res) => {
    const { refreshToken } = req.body;

    try {
      const jwt = await import('jsonwebtoken');
      const { config } = await import('../config/index.js');

      const decoded = jwt.default.verify(refreshToken, config.jwt.secret);

      if (decoded.type !== 'refresh') {
        return res.status(401).json({
          success: false,
          error: 'Invalid refresh token',
        });
      }

      // Generate new tokens
      const newToken = generateToken(decoded.userId);
      const newRefreshToken = generateRefreshToken(decoded.userId);

      res.json({
        success: true,
        token: newToken,
        refreshToken: newRefreshToken,
      });
    } catch {
      return res.status(401).json({
        success: false,
        error: 'Invalid or expired refresh token',
      });
    }
  })
);

/**
 * GET /api/auth/me
 * Get current user profile
 */
router.get(
  '/me',
  authenticate,
  asyncHandler(async (req, res) => {
    const user = await prisma.user.findUnique({
      where: { id: req.user.id },
      select: {
        id: true,
        email: true,
        role: true,
        businessName: true,
        displayName: true,
        bio: true,
        avatar: true,
        coverPhoto: true,
        address: true,
        city: true,
        state: true,
        zip: true,
        phone: true,
        industries: true,
        website: true,
        socialLinks: true,
        rating: true,
        reviewCount: true,
        responseTime: true,
        completedOrders: true,
        createdAt: true,
        _count: {
          select: {
            products: true,
            reviewsReceived: true,
            portfolioItems: true,
          },
        },
      },
    });

    res.json({
      success: true,
      user,
    });
  })
);

/**
 * PATCH /api/auth/me
 * Update current user profile
 */
router.patch(
  '/me',
  authenticate,
  [
    body('businessName').optional().trim(),
    body('displayName').optional().trim(),
    body('bio').optional().trim(),
    body('city').optional().trim(),
    body('state').optional().isLength({ min: 2, max: 2 }).toUpperCase(),
    body('phone').optional().trim(),
    body('address').optional().trim(),
    body('zip').optional().trim(),
    body('website').optional().trim(),
    body('industries').optional().isArray(),
    body('socialLinks').optional().isObject(),
  ],
  validate,
  asyncHandler(async (req, res) => {
    const allowedFields = [
      'businessName',
      'displayName',
      'bio',
      'avatar',
      'coverPhoto',
      'address',
      'city',
      'state',
      'zip',
      'phone',
      'industries',
      'website',
      'socialLinks',
    ];

    const updateData = {};
    allowedFields.forEach((field) => {
      if (req.body[field] !== undefined) {
        updateData[field] = req.body[field];
      }
    });

    const user = await prisma.user.update({
      where: { id: req.user.id },
      data: updateData,
      select: {
        id: true,
        email: true,
        role: true,
        businessName: true,
        displayName: true,
        bio: true,
        avatar: true,
        coverPhoto: true,
        address: true,
        city: true,
        state: true,
        zip: true,
        phone: true,
        industries: true,
        website: true,
        socialLinks: true,
        updatedAt: true,
      },
    });

    res.json({
      success: true,
      user,
    });
  })
);

/**
 * POST /api/auth/change-password
 * Change user password
 */
router.post(
  '/change-password',
  authenticate,
  [
    body('currentPassword').notEmpty(),
    body('newPassword').isLength({ min: 8 }),
  ],
  validate,
  asyncHandler(async (req, res) => {
    const { currentPassword, newPassword } = req.body;

    // Get user with password hash
    const user = await prisma.user.findUnique({
      where: { id: req.user.id },
    });

    // Verify current password
    const isValid = await bcrypt.compare(currentPassword, user.passwordHash);
    if (!isValid) {
      return res.status(401).json({
        success: false,
        error: 'Current password is incorrect',
      });
    }

    // Hash new password
    const newPasswordHash = await bcrypt.hash(newPassword, 12);

    // Update password
    await prisma.user.update({
      where: { id: req.user.id },
      data: { passwordHash: newPasswordHash },
    });

    res.json({
      success: true,
      message: 'Password updated successfully',
    });
  })
);

/**
 * POST /api/auth/upgrade-to-seller
 * Upgrade a buyer account to seller
 */
router.post(
  '/upgrade-to-seller',
  authenticate,
  [
    body('businessName').notEmpty().trim(),
    body('industries').isArray().notEmpty(),
    body('city').notEmpty().trim(),
    body('state').isLength({ min: 2, max: 2 }).toUpperCase(),
  ],
  validate,
  asyncHandler(async (req, res) => {
    const { businessName, industries, city, state, bio, address, zip, phone } = req.body;

    if (req.user.role === 'SELLER' || req.user.role === 'BOTH') {
      return res.status(400).json({
        success: false,
        error: 'Account is already a seller',
      });
    }

    const user = await prisma.user.update({
      where: { id: req.user.id },
      data: {
        role: 'BOTH',
        businessName,
        industries,
        city,
        state,
        bio,
        address,
        zip,
        phone,
      },
      select: {
        id: true,
        email: true,
        role: true,
        businessName: true,
        displayName: true,
        city: true,
        state: true,
        industries: true,
      },
    });

    res.json({
      success: true,
      user,
      message: 'Account upgraded to seller',
    });
  })
);

export default router;
