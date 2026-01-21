/**
 * Compliance Routes
 * AI-powered compliance validation and rules lookup
 */

import { Router } from 'express';
import { body, query, param } from 'express-validator';
import { validate } from '../middleware/validate.js';
import { authenticate, optionalAuth } from '../middleware/auth.js';
import { asyncHandler } from '../middleware/errorHandler.js';
import { complianceEngine } from '../services/compliance/ComplianceEngine.js';
import { getIndustryList, getIndustry, getIndustryCategories } from '../services/compliance/industries/index.js';
import { getStateList, getStateRules, getSupportedStates } from '../services/compliance/jurisdictions/index.js';

const router = Router();

/**
 * POST /api/compliance/validate
 * Full compliance validation for a product
 */
router.post(
  '/validate',
  authenticate,
  [
    body('industry').notEmpty(),
    body('jurisdiction').optional(),
    body('product').isObject(),
    body('product.name').notEmpty(),
  ],
  validate,
  asyncHandler(async (req, res) => {
    const { industry, jurisdiction, product } = req.body;

    // Use user's state if jurisdiction not provided
    const state = jurisdiction || req.user.state || 'CT';

    const result = await complianceEngine.validate({
      industry,
      jurisdiction: state,
      product,
      seller: {
        businessName: req.user.businessName,
        city: req.user.city,
        state: req.user.state,
        licenses: [], // Would need to fetch from DB
      },
    });

    res.json({
      success: result.success,
      validation: result,
    });
  })
);

/**
 * POST /api/compliance/quick-check
 * Quick eligibility check for a product type
 */
router.post(
  '/quick-check',
  optionalAuth,
  [
    body('industry').notEmpty(),
    body('jurisdiction').notEmpty(),
    body('productName').notEmpty(),
    body('category').optional(),
  ],
  validate,
  asyncHandler(async (req, res) => {
    const { industry, jurisdiction, productName, category } = req.body;

    const result = await complianceEngine.quickCheck({
      industry,
      jurisdiction,
      productName,
      category,
    });

    res.json({
      success: true,
      ...result,
    });
  })
);

/**
 * POST /api/compliance/generate-disclosures
 * Generate required disclosures for a product
 */
router.post(
  '/generate-disclosures',
  authenticate,
  [
    body('industry').notEmpty(),
    body('jurisdiction').optional(),
    body('product').isObject(),
  ],
  validate,
  asyncHandler(async (req, res) => {
    const { industry, jurisdiction, product } = req.body;

    const state = jurisdiction || req.user.state || 'CT';

    const result = await complianceEngine.generateDisclosures({
      industry,
      jurisdiction: state,
      product,
      seller: {
        businessName: req.user.businessName,
        address: req.user.address,
        city: req.user.city,
        state: req.user.state,
      },
    });

    res.json(result);
  })
);

/**
 * POST /api/compliance/ask
 * Ask a compliance question
 */
router.post(
  '/ask',
  optionalAuth,
  [
    body('industry').notEmpty(),
    body('jurisdiction').notEmpty(),
    body('question').notEmpty(),
    body('context').optional(),
  ],
  validate,
  asyncHandler(async (req, res) => {
    const { industry, jurisdiction, question, context } = req.body;

    const result = await complianceEngine.askQuestion({
      industry,
      jurisdiction,
      question,
      context,
    });

    res.json(result);
  })
);

// ============================================
// RULES REFERENCE ENDPOINTS
// ============================================

/**
 * GET /api/compliance/industries
 * Get all supported industries
 */
router.get(
  '/industries',
  asyncHandler(async (req, res) => {
    const industries = getIndustryList();

    res.json({
      success: true,
      industries,
    });
  })
);

/**
 * GET /api/compliance/industries/:id
 * Get full rules for an industry
 */
router.get(
  '/industries/:id',
  [param('id').notEmpty()],
  validate,
  asyncHandler(async (req, res) => {
    const { id } = req.params;

    const industry = getIndustry(id);

    if (!industry) {
      return res.status(404).json({
        success: false,
        error: 'Industry not found',
      });
    }

    res.json({
      success: true,
      industry,
    });
  })
);

/**
 * GET /api/compliance/industries/:id/categories
 * Get categories for an industry
 */
router.get(
  '/industries/:id/categories',
  [param('id').notEmpty()],
  validate,
  asyncHandler(async (req, res) => {
    const { id } = req.params;

    const categories = getIndustryCategories(id);

    if (!categories.length) {
      return res.status(404).json({
        success: false,
        error: 'Industry not found or has no categories',
      });
    }

    res.json({
      success: true,
      categories,
    });
  })
);

/**
 * GET /api/compliance/jurisdictions
 * Get all supported jurisdictions (states)
 */
router.get(
  '/jurisdictions',
  asyncHandler(async (req, res) => {
    const states = getStateList();
    const supported = getSupportedStates();

    res.json({
      success: true,
      jurisdictions: states,
      supported,
    });
  })
);

/**
 * GET /api/compliance/jurisdictions/:state
 * Get rules for a specific state
 */
router.get(
  '/jurisdictions/:state',
  [
    param('state').isLength({ min: 2, max: 2 }),
    query('industry').optional(),
  ],
  validate,
  asyncHandler(async (req, res) => {
    const { state } = req.params;
    const { industry } = req.query;

    const stateRules = getStateRules(state.toUpperCase());

    if (!stateRules) {
      return res.status(404).json({
        success: false,
        error: 'State not found or not yet supported',
        supported: getSupportedStates(),
      });
    }

    // If industry specified, return only that industry's rules
    if (industry && stateRules[industry]) {
      return res.json({
        success: true,
        state: {
          id: stateRules.id,
          name: stateRules.name,
          [industry]: stateRules[industry],
        },
      });
    }

    res.json({
      success: true,
      state: stateRules,
    });
  })
);

/**
 * GET /api/compliance/check-product-type
 * Check if a product type is allowed in a jurisdiction
 */
router.get(
  '/check-product-type',
  [
    query('industry').notEmpty(),
    query('state').notEmpty(),
    query('category').optional(),
    query('productType').optional(),
  ],
  validate,
  asyncHandler(async (req, res) => {
    const { industry, state, category, productType } = req.query;

    const industryRules = getIndustry(industry);
    const stateRules = getStateRules(state.toUpperCase());

    if (!industryRules) {
      return res.status(404).json({
        success: false,
        error: 'Industry not found',
      });
    }

    // Check against allowed and prohibited lists
    const productSearch = (productType || category || '').toLowerCase();

    const isAllowed = industryRules.allowed.some((item) =>
      item.toLowerCase().includes(productSearch)
    );

    const isProhibited = industryRules.prohibited.some((item) =>
      item.toLowerCase().includes(productSearch)
    );

    // Check state-specific rules if food industry
    let stateAllowed = true;
    let stateProhibited = false;

    if (industry === 'food' && stateRules?.food) {
      if (stateRules.food.allowedProducts?.list) {
        stateAllowed = stateRules.food.allowedProducts.list.some((item) =>
          item.toLowerCase().includes(productSearch)
        );
      }
      if (stateRules.food.prohibitedProducts) {
        stateProhibited = stateRules.food.prohibitedProducts.some((item) =>
          item.toLowerCase().includes(productSearch)
        );
      }
    }

    res.json({
      success: true,
      productType: productSearch,
      industry: industryRules.name,
      state: stateRules?.name || state,
      result: {
        industryAllowed: isAllowed && !isProhibited,
        stateAllowed: stateAllowed && !stateProhibited,
        overallAllowed: isAllowed && !isProhibited && stateAllowed && !stateProhibited,
        notes: isProhibited
          ? 'This product type appears on the prohibited list'
          : stateProhibited
            ? 'This product type is prohibited in this state'
            : !isAllowed
              ? 'This product type was not found on the allowed list - verify eligibility'
              : 'This product type appears to be allowed',
      },
    });
  })
);

export default router;
