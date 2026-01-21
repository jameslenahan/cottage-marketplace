/**
 * AI-Powered Compliance Validation Engine
 * Uses Claude API to validate products against industry and jurisdiction rules
 */

import Anthropic from '@anthropic-ai/sdk';
import { config } from '../../config/index.js';
import { industries, getIndustry } from './industries/index.js';
import { getJurisdictionRules, getStateRules, federalRules } from './jurisdictions/index.js';

class ComplianceEngine {
  constructor() {
    this.apiKeyAvailable = !!config.anthropic.apiKey;
    if (this.apiKeyAvailable) {
      this.anthropic = new Anthropic({
        apiKey: config.anthropic.apiKey,
      });
    }
    this.model = config.anthropic.model;
  }

  /**
   * Full product validation
   * @param {Object} params - Validation parameters
   * @param {string} params.industry - Industry ID (food, candles, etc.)
   * @param {string} params.jurisdiction - State code (CT, NY, MA)
   * @param {Object} params.product - Product details
   * @param {Object} params.seller - Seller information
   * @returns {Object} Validation result
   */
  async validate({ industry, jurisdiction, product, seller }) {
    const industryRules = getIndustry(industry);
    const jurisdictionRules = getJurisdictionRules(jurisdiction, industry);

    if (!industryRules) {
      return {
        success: false,
        error: `Unknown industry: ${industry}`,
      };
    }

    // If no API key, use rule-based validation
    if (!this.apiKeyAvailable) {
      console.log('Anthropic API key not configured, using rule-based validation');
      return this.ruleBasedValidation({ industry, jurisdiction, product, seller, industryRules, jurisdictionRules });
    }

    const systemPrompt = this.buildSystemPrompt(industryRules, jurisdictionRules);
    const userPrompt = this.buildValidationPrompt(product, seller, industry, jurisdiction);

    try {
      const response = await this.anthropic.messages.create({
        model: this.model,
        max_tokens: 4096,
        system: systemPrompt,
        messages: [{ role: 'user', content: userPrompt }],
      });

      const content = response.content[0].text;
      const result = this.parseValidationResponse(content);

      return {
        success: true,
        ...result,
        rawResponse: content,
      };
    } catch (error) {
      console.error('Compliance validation error:', error);
      // Fallback to rule-based validation on API error
      console.log('Falling back to rule-based validation');
      return this.ruleBasedValidation({ industry, jurisdiction, product, seller, industryRules, jurisdictionRules });
    }
  }

  /**
   * Rule-based validation fallback when AI is unavailable
   */
  ruleBasedValidation({ industry, jurisdiction, product, seller, industryRules, jurisdictionRules }) {
    const issues = [];
    const requiredActions = [];
    let decision = 'APPROVED';

    const productName = (product.name || '').toLowerCase();
    const details = product.details || {};

    // Check if product type is prohibited
    const prohibited = industryRules.prohibited || [];
    for (const item of prohibited) {
      if (productName.includes(item.toLowerCase().split(' ')[0])) {
        issues.push(`Product may contain prohibited item: ${item}`);
        decision = 'REJECTED';
        requiredActions.push({
          action: `Verify that your product is not a ${item}`,
          priority: 'high',
          category: 'formulation',
        });
      }
    }

    // Check state-specific prohibited products
    if (jurisdictionRules.state?.[industry]?.prohibitedProducts) {
      for (const item of jurisdictionRules.state[industry].prohibitedProducts) {
        if (productName.includes(item.toLowerCase().split(' ')[0])) {
          issues.push(`Product type prohibited in ${jurisdiction}: ${item}`);
          decision = 'REJECTED';
        }
      }
    }

    // Food-specific validations
    if (industry === 'food') {
      // Check for required fields
      if (!details.ingredients || details.ingredients.length === 0) {
        issues.push('Ingredients list is required');
        requiredActions.push({
          action: 'Add a complete list of ingredients',
          priority: 'high',
          category: 'labeling',
        });
        if (decision !== 'REJECTED') decision = 'NEEDS_CHANGES';
      }

      // Check allergens
      if (!details.allergens) {
        requiredActions.push({
          action: 'Specify any allergens present (or confirm none)',
          priority: 'medium',
          category: 'labeling',
        });
        if (decision !== 'REJECTED') decision = 'NEEDS_CHANGES';
      }

      // Check net weight
      if (!details.netWeight || details.netWeight <= 0) {
        requiredActions.push({
          action: 'Specify the net weight of the product',
          priority: 'medium',
          category: 'labeling',
        });
        if (decision !== 'REJECTED') decision = 'NEEDS_CHANGES';
      }

      // Generate allergen statement
      const allergenStatement = details.allergens && details.allergens.length > 0
        ? `Contains: ${details.allergens.map(a => a.charAt(0).toUpperCase() + a.slice(1)).join(', ')}`
        : null;

      // Get state disclaimer
      const stateDisclaimer = jurisdictionRules.state?.[industry]?.labelRequirements?.disclaimer?.text
        || industryRules.defaultDisclaimer
        || 'Made in a home kitchen that is not subject to routine government food safety inspection.';

      return {
        success: true,
        decision,
        confidence: 0.7,
        summary: decision === 'APPROVED'
          ? 'Product passes basic compliance checks. Ensure all labeling requirements are met before sale.'
          : decision === 'NEEDS_CHANGES'
            ? 'Product requires additional information before it can be approved.'
            : 'Product does not meet compliance requirements.',
        compliance: {
          productAllowed: decision !== 'REJECTED',
          productAllowedReason: decision === 'REJECTED' ? 'Product type may be prohibited' : 'Product type appears to be allowed',
          materialsCompliant: true,
          materialsIssues: [],
          safetyCompliant: true,
          safetyIssues: [],
          licensingCompliant: true,
          licensingRequired: jurisdictionRules.state?.[industry]?.licensing?.requirements || [],
          disclosuresComplete: decision === 'APPROVED',
          disclosuresMissing: requiredActions.filter(a => a.category === 'labeling').map(a => a.action),
        },
        requiredActions,
        generatedDisclosures: {
          ingredientList: details.ingredients ? `Ingredients: ${details.ingredients.join(', ')}` : null,
          allergenStatement,
          warningLabel: null,
          disclaimer: stateDisclaimer,
        },
        notes: 'Validation performed using rule-based checks. For comprehensive compliance verification, please ensure AI validation is enabled.',
      };
    }

    // Candle-specific validations
    if (industry === 'candles') {
      if (!details.waxType) {
        requiredActions.push({
          action: 'Specify the type of wax used',
          priority: 'medium',
          category: 'labeling',
        });
        if (decision !== 'REJECTED') decision = 'NEEDS_CHANGES';
      }

      if (!details.wickType) {
        requiredActions.push({
          action: 'Specify the type of wick used',
          priority: 'medium',
          category: 'labeling',
        });
        if (decision !== 'REJECTED') decision = 'NEEDS_CHANGES';
      }

      return {
        success: true,
        decision,
        confidence: 0.7,
        summary: decision === 'APPROVED'
          ? 'Candle product passes basic compliance checks.'
          : 'Candle product requires additional information.',
        compliance: {
          productAllowed: true,
          productAllowedReason: 'Candles are generally allowed for home-based sale',
          materialsCompliant: true,
          materialsIssues: [],
          safetyCompliant: true,
          safetyIssues: [],
          licensingCompliant: true,
          licensingRequired: [],
          disclosuresComplete: decision === 'APPROVED',
          disclosuresMissing: requiredActions.filter(a => a.category === 'labeling').map(a => a.action),
        },
        requiredActions,
        generatedDisclosures: {
          warningLabel: 'CAUTION: Never leave a burning candle unattended. Keep away from children and pets.',
          disclaimer: null,
        },
        notes: 'Validation performed using rule-based checks.',
      };
    }

    // Default validation for other industries
    return {
      success: true,
      decision: 'APPROVED',
      confidence: 0.6,
      summary: 'Product passes basic compliance checks for this industry.',
      compliance: {
        productAllowed: true,
        productAllowedReason: 'Product type appears to be allowed',
        materialsCompliant: true,
        materialsIssues: [],
        safetyCompliant: true,
        safetyIssues: [],
        licensingCompliant: true,
        licensingRequired: [],
        disclosuresComplete: true,
        disclosuresMissing: [],
      },
      requiredActions: [],
      generatedDisclosures: {},
      notes: 'Basic validation performed. Consider enabling AI validation for comprehensive compliance checking.',
    };
  }

  /**
   * Quick eligibility check
   */
  async quickCheck({ industry, jurisdiction, productName, category }) {
    const industryRules = getIndustry(industry);
    const stateRules = getStateRules(jurisdiction);

    if (!industryRules) {
      return { eligible: false, reason: `Unknown industry: ${industry}` };
    }

    // Rule-based quick check (works without API)
    const productLower = (productName || '').toLowerCase();

    // Check against prohibited list
    const prohibited = industryRules.prohibited || [];
    for (const item of prohibited) {
      const itemWords = item.toLowerCase().split(' ');
      if (itemWords.some(word => productLower.includes(word) && word.length > 3)) {
        return {
          eligible: false,
          confidence: 'medium',
          reason: `"${item}" is typically prohibited for cottage industry sale`,
          suggestion: 'Consider an alternative product formulation',
        };
      }
    }

    // Check state-specific prohibited products
    if (stateRules?.[industry]?.prohibitedProducts) {
      for (const item of stateRules[industry].prohibitedProducts) {
        const itemWords = item.toLowerCase().split(' ');
        if (itemWords.some(word => productLower.includes(word) && word.length > 3)) {
          return {
            eligible: false,
            confidence: 'high',
            reason: `"${item}" is prohibited in ${stateRules.name}`,
            suggestion: 'This product type is not allowed under state cottage food laws',
          };
        }
      }
    }

    // Check against allowed list for positive match
    const allowed = industryRules.allowed || [];
    const isExplicitlyAllowed = allowed.some(item => {
      const itemWords = item.toLowerCase().split(' ');
      return itemWords.some(word => productLower.includes(word) && word.length > 3);
    });

    if (isExplicitlyAllowed) {
      return {
        eligible: true,
        confidence: 'high',
        reason: 'This product type is typically allowed for cottage industry sale',
        suggestion: null,
      };
    }

    // If API is available, use it for more nuanced check
    if (this.apiKeyAvailable) {
      const prompt = `You are a compliance expert. Quickly assess if this product type is likely eligible for sale as a cottage/home-based business.

Industry: ${industryRules.name}
State: ${stateRules?.name || jurisdiction}
Product Name: ${productName}
Category: ${category || 'Not specified'}

Based on typical ${stateRules?.name || 'state'} cottage industry laws for ${industryRules.name.toLowerCase()}, is this type of product generally allowed?

Respond in JSON format:
{
  "eligible": true/false,
  "confidence": "high"/"medium"/"low",
  "reason": "Brief explanation",
  "suggestion": "Optional suggestion if not eligible or needs attention"
}`;

      try {
        const response = await this.anthropic.messages.create({
          model: this.model,
          max_tokens: 500,
          messages: [{ role: 'user', content: prompt }],
        });

        const content = response.content[0].text;
        const jsonMatch = content.match(/\{[\s\S]*\}/);
        if (jsonMatch) {
          return JSON.parse(jsonMatch[0]);
        }
      } catch (error) {
        console.error('Quick check AI error:', error);
      }
    }

    // Default: assume eligible but with low confidence
    return {
      eligible: true,
      confidence: 'low',
      reason: 'Product type not explicitly prohibited. Verify compliance before selling.',
      suggestion: 'Review state-specific cottage food laws to confirm eligibility',
    };
  }

  /**
   * Generate required disclosures for a product
   */
  async generateDisclosures({ industry, jurisdiction, product, seller }) {
    const industryRules = getIndustry(industry);
    const stateRules = getStateRules(jurisdiction);

    const prompt = `You are a labeling compliance expert. Generate all required disclosures and label text for this product.

Industry: ${industryRules?.name || industry}
State: ${stateRules?.name || jurisdiction}
Business Name: ${seller.businessName}
Business Address: ${seller.address || 'Not provided'}

Product Details:
${JSON.stringify(product, null, 2)}

Based on federal and ${stateRules?.name || 'state'} requirements, generate:
1. Primary label text (product name, business info)
2. Ingredient list (properly formatted)
3. Required warnings/disclaimers
4. Allergen statement (if applicable)
5. Net weight/volume statement
6. Any industry-specific disclosures

Respond in JSON format:
{
  "primaryLabel": {
    "productName": "...",
    "businessName": "...",
    "businessAddress": "...",
    "netWeight": "..."
  },
  "ingredientList": "Ingredients: ...",
  "allergenStatement": "Contains: ... or null if none",
  "warnings": ["warning 1", "warning 2"],
  "disclaimer": "Required cottage food/home production disclaimer",
  "additionalDisclosures": ["any other required disclosures"]
}`;

    try {
      const response = await this.anthropic.messages.create({
        model: this.model,
        max_tokens: 2000,
        messages: [{ role: 'user', content: prompt }],
      });

      const content = response.content[0].text;
      const jsonMatch = content.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        return {
          success: true,
          disclosures: JSON.parse(jsonMatch[0]),
        };
      }

      return { success: false, error: 'Failed to generate disclosures' };
    } catch (error) {
      console.error('Generate disclosures error:', error);
      return { success: false, error: error.message };
    }
  }

  /**
   * Answer compliance questions
   */
  async askQuestion({ industry, jurisdiction, question, context }) {
    const industryRules = getIndustry(industry);
    const jurisdictionRules = getJurisdictionRules(jurisdiction, industry);

    const systemPrompt = `You are a knowledgeable compliance assistant specializing in cottage industry regulations.
You help makers understand compliance requirements for their home-based businesses.

Industry context: ${industryRules?.name || industry}
State: ${jurisdiction}

Key rules to reference:
${JSON.stringify(industryRules, null, 2)}

${jurisdictionRules.state ? `State-specific rules:\n${JSON.stringify(jurisdictionRules.state, null, 2)}` : ''}

Always:
- Cite specific regulations when possible
- Be clear about what's required vs recommended
- Note when requirements vary by locality
- Recommend consulting official sources for final confirmation
- Be helpful but not legal advice`;

    try {
      const response = await this.anthropic.messages.create({
        model: this.model,
        max_tokens: 2000,
        system: systemPrompt,
        messages: [{
          role: 'user',
          content: context ? `Context: ${context}\n\nQuestion: ${question}` : question,
        }],
      });

      return {
        success: true,
        answer: response.content[0].text,
        industry,
        jurisdiction,
      };
    } catch (error) {
      console.error('Ask question error:', error);
      return { success: false, error: error.message };
    }
  }

  /**
   * Build system prompt with all relevant rules
   */
  buildSystemPrompt(industryRules, jurisdictionRules) {
    return `You are an expert compliance validator for cottage industry products. Your job is to validate products against both industry-specific rules and jurisdiction-specific regulations.

INDUSTRY RULES (${industryRules.name}):
${JSON.stringify(industryRules, null, 2)}

JURISDICTION RULES:
${JSON.stringify(jurisdictionRules, null, 2)}

FEDERAL REQUIREMENTS:
${JSON.stringify(federalRules, null, 2)}

Your task is to thoroughly validate products against ALL applicable rules and provide:
1. A clear APPROVED/NEEDS_CHANGES/REJECTED decision
2. Specific compliance issues found
3. Required changes or missing information
4. Required disclosures for the product

Be thorough but fair. Minor issues should result in NEEDS_CHANGES, not REJECTED.
Only REJECT products that are fundamentally not allowed or have serious safety concerns.

Always respond in valid JSON format.`;
  }

  /**
   * Build the validation prompt
   */
  buildValidationPrompt(product, seller, industry, jurisdiction) {
    return `Please validate this ${industry} product for sale in ${jurisdiction}:

PRODUCT INFORMATION:
- Name: ${product.name}
- Category: ${product.category || 'Not specified'}
- Description: ${product.description || 'Not provided'}
- Price: $${product.price}

PRODUCT DETAILS:
${JSON.stringify(product.details || product, null, 2)}

SELLER INFORMATION:
- Business Name: ${seller.businessName || 'Not provided'}
- Location: ${seller.city || ''}, ${seller.state || jurisdiction}
- Licenses: ${JSON.stringify(seller.licenses || [])}

Please provide your validation in this exact JSON format:
{
  "decision": "APPROVED" | "NEEDS_CHANGES" | "REJECTED",
  "confidence": 0.0-1.0,
  "summary": "Brief summary of validation result",
  "compliance": {
    "productAllowed": true/false,
    "productAllowedReason": "Why the product type is/isn't allowed",
    "materialsCompliant": true/false,
    "materialsIssues": ["any material/ingredient issues"],
    "safetyCompliant": true/false,
    "safetyIssues": ["any safety concerns"],
    "licensingCompliant": true/false,
    "licensingRequired": ["required licenses"],
    "disclosuresComplete": true/false,
    "disclosuresMissing": ["missing required disclosures"]
  },
  "requiredActions": [
    {
      "action": "What needs to be done",
      "priority": "high" | "medium" | "low",
      "category": "labeling" | "licensing" | "safety" | "formulation" | "documentation"
    }
  ],
  "generatedDisclosures": {
    "ingredientList": "Properly formatted ingredient list if applicable",
    "allergenStatement": "Allergen statement if applicable",
    "warningLabel": "Required warning text if applicable",
    "disclaimer": "Required cottage food/home production disclaimer"
  },
  "notes": "Any additional notes or recommendations"
}`;
  }

  /**
   * Parse the AI response into structured format
   */
  parseValidationResponse(content) {
    try {
      // Try to find JSON in the response
      const jsonMatch = content.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        const parsed = JSON.parse(jsonMatch[0]);
        return {
          decision: parsed.decision || 'NEEDS_CHANGES',
          confidence: parsed.confidence || 0.5,
          summary: parsed.summary || 'Validation complete',
          compliance: parsed.compliance || {},
          requiredActions: parsed.requiredActions || [],
          generatedDisclosures: parsed.generatedDisclosures || {},
          notes: parsed.notes || '',
        };
      }

      // If no JSON found, try to extract key information
      return {
        decision: content.includes('APPROVED') ? 'APPROVED' :
          content.includes('REJECTED') ? 'REJECTED' : 'NEEDS_CHANGES',
        confidence: 0.5,
        summary: content.substring(0, 500),
        compliance: {},
        requiredActions: [],
        generatedDisclosures: {},
        notes: 'Response could not be fully parsed',
      };
    } catch (error) {
      console.error('Parse validation response error:', error);
      return {
        decision: 'NEEDS_CHANGES',
        confidence: 0.3,
        summary: 'Validation response parsing failed',
        compliance: {},
        requiredActions: [{
          action: 'Manual review required',
          priority: 'high',
          category: 'documentation',
        }],
        generatedDisclosures: {},
        notes: content.substring(0, 500),
      };
    }
  }

  /**
   * Get industry rules (for API exposure)
   */
  getIndustryRules(industryId) {
    return getIndustry(industryId);
  }

  /**
   * Get all industries (for API exposure)
   */
  getAllIndustries() {
    return Object.values(industries).map((i) => ({
      id: i.id,
      name: i.name,
      icon: i.icon,
      description: i.description,
      categories: i.categories,
    }));
  }

  /**
   * Get jurisdiction rules (for API exposure)
   */
  getJurisdictionRules(stateCode, industry) {
    return getJurisdictionRules(stateCode, industry);
  }
}

// Export singleton instance
export const complianceEngine = new ComplianceEngine();
export default complianceEngine;
