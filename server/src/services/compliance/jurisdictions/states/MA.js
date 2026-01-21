/**
 * Massachusetts State Compliance Rules
 * Residential kitchen regulations
 */

export const maRules = {
  id: 'MA',
  name: 'Massachusetts',
  abbreviation: 'MA',

  food: {
    law: 'Residential Kitchen Operations (105 CMR 590.000)',
    programName: 'Residential Kitchen Operation',

    licensing: {
      required: 'Conditional',
      type: 'Registration with local Board of Health',
      agency: 'Local Board of Health',
      notes: [
        'No state license required for qualifying products under sales threshold',
        'May need to register with local board of health',
        'Some municipalities require permits',
        'Requirements vary by city/town',
      ],
      tiers: [
        {
          tier: 'Tier 1',
          salesLimit: 25000,
          requirements: 'Full exemption in most cases',
        },
        {
          tier: 'Tier 2',
          salesLimit: 50000,
          requirements: 'Requires local board of health approval',
        },
      ],
    },

    salesLimits: {
      tier1: {
        maxAnnualGross: 25000,
        notes: 'Full exemption in most municipalities',
      },
      tier2: {
        maxAnnualGross: 50000,
        notes: 'Requires local board of health approval',
      },
      salesType: 'Direct-to-consumer',
      restrictions: [
        'Maximum $25,000 for full exemption',
        '$25,001-$50,000 requires local board of health approval',
        'Direct-to-consumer sales',
        'Can sell at farmers markets',
        'Can ship within Massachusetts',
        'No wholesale unless approved',
      ],
    },

    productionRules: [
      'Produced in residential kitchen',
      'Only household members involved in production',
      'Proper handwashing and sanitation',
      'Pets excluded from kitchen during production',
      'No smoking during food preparation',
      'Kitchen must meet basic sanitation standards',
    ],

    allowedProducts: {
      list: [
        'Baked goods (breads, cookies, cakes, pastries)',
        'Candy and confections',
        'Jams, jellies, preserves',
        'Dried fruits, herbs, spices',
        'Granola and cereals',
        'Popcorn and snack foods',
        'Fruit pies (without custard)',
        'Acidified foods (pickles, with proper pH)',
        'Some fermented foods (with approval)',
        'Maple syrup (with grading)',
        'Honey (with proper labeling)',
        'Dry baking mixes',
        'Nut butters (some restrictions)',
        'Trail mixes',
      ],
      notes: 'MA has a relatively flexible cottage food law',
    },

    prohibitedProducts: [
      'Potentially hazardous (TCS) foods',
      'Cream-filled baked goods',
      'Custard pies',
      'Fresh cut produce',
      'Meat, poultry, fish',
      'Dairy products requiring refrigeration',
      'Low-acid canned foods',
      'Beverages (some exceptions)',
    ],

    allowedVenues: [
      'Home (point of production)',
      'Farmers markets',
      'Farm stands',
      'Craft fairs',
      'Community events',
      'Internet sales (MA delivery)',
      'Some retail locations (check local rules)',
    ],

    labelRequirements: {
      required: [
        'Business name and address',
        'Product name',
        'Ingredients list',
        'Net weight or count',
        'Allergen declaration',
        'Home production disclaimer',
        'Production date or lot number',
      ],
      disclaimer: {
        text: 'This Product is Home Produced',
        placement: 'Clearly visible on label',
      },
    },

    specialRequirements: {
      acidifiedFoods: {
        notes: 'Pickles and acidified foods may be allowed with proper documentation',
        requirements: ['pH testing', 'Process documentation', 'May need approval'],
      },
      mapleSyrup: {
        notes: 'Must meet MA grading standards',
        grading: 'Required for commercial sale',
      },
      honey: {
        notes: 'Specific labeling requirements',
        requirements: ['Source disclosure', 'Weight', 'Producer info'],
      },
    },

    resources: {
      website: 'https://www.mass.gov/service-details/requirements-for-operating-a-residential-kitchen',
      notes: 'Contact local Board of Health for specific requirements',
    },
  },

  general: {
    businessRegistration: {
      required: 'May be required',
      agency: 'Massachusetts Secretary of the Commonwealth',
      website: 'https://www.sec.state.ma.us/',
      notes: 'DBA filing may be required',
    },
    salesTax: {
      rate: 0.0625, // 6.25%
      notes: 'Most food for human consumption exempt',
      collectOn: 'Non-exempt goods',
      registration: 'Department of Revenue',
      url: 'https://www.mass.gov/orgs/massachusetts-department-of-revenue',
    },
    homeBasedBusiness: {
      zoning: 'Varies by municipality',
      notes: 'Check with local zoning board',
      homeOccupation: 'May need home occupation permit',
    },
    localVariations: {
      notes: 'Massachusetts has significant variation between municipalities',
      recommendation: 'Always check with your local Board of Health',
    },
  },
};

export default maRules;
