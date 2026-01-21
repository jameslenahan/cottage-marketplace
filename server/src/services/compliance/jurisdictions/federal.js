/**
 * Federal Compliance Rules
 * FDA, FTC, CPSC requirements that apply nationally
 */

export const federalRules = {
  id: 'federal',
  name: 'Federal Requirements',

  // FDA Food Labeling
  food: {
    agency: 'FDA',
    laws: ['FD&C Act', 'FALCPA', 'FSMA'],
    requirements: [
      'Allergen labeling (FALCPA - Big 9 allergens)',
      'Ingredient listing in descending order by weight',
      'No adulterated or misbranded products',
      'Net weight statement required',
      'Business name and address on label',
      'Common/usual name of product',
    ],
    allergens: {
      list: ['milk', 'eggs', 'fish', 'shellfish', 'tree_nuts', 'peanuts', 'wheat', 'soybeans', 'sesame'],
      labelingRules: [
        'Must declare in ingredient list OR "Contains" statement',
        'Tree nuts and fish must identify specific type',
        'May contain statements for cross-contact are voluntary',
        'Allergen must be in plain English',
      ],
    },
    prohibitedClaims: [
      'Health claims without FDA approval',
      'Cure/treat/prevent disease claims',
      'Structure/function claims without disclaimer',
    ],
  },

  // FDA Cosmetics
  cosmetics: {
    agency: 'FDA',
    laws: ['FD&C Act'],
    requirements: [
      'Products must be safe under intended use',
      'No adulterated or misbranded products',
      'Ingredient labeling (INCI names)',
      'Color additives must be FDA-approved',
      'Net contents declaration',
      'Name and place of business',
    ],
    prohibitedClaims: [
      'Drug claims (treats, cures, prevents)',
      'Claims about affecting body structure/function',
    ],
    colorAdditives: {
      rule: 'All colorants must be FDA-approved for cosmetic use',
      categories: ['D&C', 'FD&C', 'External D&C'],
      restrictions: [
        'Some colors only approved for specific uses',
        'Eye area has additional restrictions',
        'Lip products have specific allowed colors',
      ],
    },
  },

  // CPSC Candle Safety
  candles: {
    agency: 'CPSC',
    laws: ['Consumer Product Safety Act'],
    requirements: [
      'No lead-core wicks (banned since 2003)',
      'Zinc-core wicks must meet CPSC limits',
      'Fire safety warnings required',
    ],
    leadWickBan: {
      effective: '2003-10-15',
      rule: 'Candles with lead-cored wicks and wicks with greater than 0.06% lead by weight are banned',
    },
    warningRequirements: [
      'Warning about fire hazard',
      'Instructions for safe use',
      'Clear and conspicuous placement',
    ],
  },

  // FTC Textile Labeling
  textiles: {
    agency: 'FTC',
    laws: ['Textile Fiber Products Identification Act', 'Care Labeling Rule'],
    requirements: [
      'Fiber content disclosure',
      'Country of origin',
      'Manufacturer/seller identification',
      'Care labeling (Care Labeling Rule)',
    ],
    fiberContent: {
      rules: [
        'Generic fiber names required',
        'Percentage by weight',
        'Fibers over 5% must be listed',
        'Under 5% can be "other fiber(s)"',
        'Within 3% accuracy tolerance',
      ],
    },
    careLabeling: {
      required: true,
      methods: ['Symbols', 'Written instructions', 'Both'],
      permanence: 'Must remain legible for product lifetime',
      attachment: 'Permanently attached for most garments',
    },
    countryOfOrigin: {
      required: true,
      format: 'Made in [Country]',
      rules: [
        'Country where product was manufactured',
        'USA marking requires substantial transformation in US',
      ],
    },
  },

  // CPSIA - Children's Products
  childrensProducts: {
    agency: 'CPSC',
    law: 'Consumer Product Safety Improvement Act (CPSIA)',
    definition: 'Products designed or intended primarily for children 12 years of age or younger',
    requirements: [
      'Lead content limits',
      'Phthalate restrictions',
      'Third-party testing (with exemptions)',
      'Tracking labels',
      'Age grading',
      'Choking hazard warnings',
    ],
    leadLimits: {
      substrate: '100 ppm (parts per million)',
      surfaceCoating: '90 ppm',
      exemptions: [
        'Unfinished/untreated wood',
        'Precious gemstones',
        'Certain natural materials',
      ],
    },
    phthalates: {
      limit: '0.1%',
      applies: 'Plasticized materials in toys and childcare articles',
    },
    trackingLabels: {
      required: true,
      mustInclude: [
        'Manufacturer name',
        'Location and date of production',
        'Batch/run number or other identifying info',
        'Other identifying characteristics',
      ],
    },
    chokingHazards: {
      smallParts: {
        age: 'Under 3 years',
        test: 'Small parts cylinder test',
        warning: 'CHOKING HAZARD - Small parts. Not for children under 3 years.',
      },
      balloons: {
        warning: 'CHOKING HAZARD - Children under 8 years can choke or suffocate on uninflated or broken balloons.',
      },
      smallBalls: {
        warning: 'CHOKING HAZARD - This toy is a small ball. Not for children under 3 years.',
      },
      marbles: {
        warning: 'CHOKING HAZARD - Toy contains a marble. Not for children under 3 years.',
      },
    },
    smallBatchExemption: {
      description: 'Exemption from third-party testing requirements',
      conditions: [
        'Gross revenue from all consumer products ≤ $1,000,000 annually',
        '≤ 7,500 units of product line manufactured annually',
        'Product qualifies as handmade',
      ],
      note: 'Exemption is from testing requirement only - products must still meet safety standards',
      registration: 'Must register with CPSC to claim exemption',
    },
    testingExemptions: [
      'Unfinished/untreated wood (lead testing)',
      'Certain natural materials',
      'CPSC-determined exemptions',
    ],
  },

  // General requirements
  general: {
    businessIdentification: {
      required: true,
      options: ['Business name', 'Registered trademark'],
      address: 'Physical address required (no P.O. boxes for some products)',
    },
    truthInAdvertising: {
      agency: 'FTC',
      requirements: [
        'Claims must be truthful and not misleading',
        'Claims must be substantiated',
        'Disclosures must be clear and conspicuous',
      ],
    },
  },
};

// Helper function to get federal rules for a specific industry
export const getFederalRulesForIndustry = (industry) => {
  const mapping = {
    food: ['food', 'childrensProducts', 'general'],
    candles: ['candles', 'general'],
    bath_body: ['cosmetics', 'childrensProducts', 'general'],
    textiles: ['textiles', 'childrensProducts', 'general'],
    woodworking: ['childrensProducts', 'general'],
  };

  const relevantRules = mapping[industry] || ['general'];
  const result = {};

  relevantRules.forEach((ruleKey) => {
    if (federalRules[ruleKey]) {
      result[ruleKey] = federalRules[ruleKey];
    }
  });

  return result;
};

export default federalRules;
