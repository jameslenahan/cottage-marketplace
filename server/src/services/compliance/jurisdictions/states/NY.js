/**
 * New York State Compliance Rules
 * Home processor exemption and cottage food regulations
 */

export const nyRules = {
  id: 'NY',
  name: 'New York',
  abbreviation: 'NY',

  food: {
    law: 'Article 20-C (Home Processor Exemption)',
    programName: 'Home Processor Exemption',

    licensing: {
      required: false,
      type: 'Exemption (no license needed for qualifying products)',
      agency: 'New York Department of Agriculture and Markets',
      notes: [
        'Home processor exemption - no license required for qualifying products',
        'Must register with NY Dept of Ag & Markets for farmers markets',
        'NYC requires additional permits (Health Dept)',
        'Some counties may have additional requirements',
      ],
      registrationUrl: 'https://agriculture.ny.gov/food-safety/home-processing',
    },

    salesLimits: {
      maxAnnualGross: 75000,
      salesType: 'Direct-to-consumer and limited wholesale',
      restrictions: [
        'Maximum $75,000 gross annual sales',
        'Direct-to-consumer sales primarily',
        'Limited wholesale to specific venues',
        'Can sell at farmers markets, farm stands, craft fairs',
        'Can ship within NY state',
        'Internet sales allowed with in-state shipping',
      ],
    },

    productionRules: [
      'Produced in home kitchen',
      'Follow good sanitary practices',
      'No smoking during production',
      'Pets excluded from production area',
      'Proper handwashing facilities',
      'Clean and sanitary conditions',
    ],

    allowedProducts: {
      list: [
        'Baked goods (including fruit pies)',
        'Jams, jellies, preserves',
        'Candy and confections',
        'Fruit butters (with proper pH documentation)',
        'Acidified foods (with process review for some)',
        'Fermented vegetables (with training for some)',
        'Dried herbs and spices',
        'Popcorn and snack mixes',
        'Granola and cereals',
        'Some beverages (non-dairy, shelf-stable)',
        'Maple syrup (with grading)',
        'Honey',
        'Roasted coffee beans',
        'Dried pasta',
        'Trail mixes',
      ],
      notes: 'NY has one of the more permissive cottage food laws',
    },

    prohibitedProducts: [
      'Potentially hazardous foods requiring refrigeration',
      'Dairy products',
      'Meat, poultry, fish',
      'Canned low-acid vegetables',
      'Fresh salsa and sauces (unless acidified)',
      'Custard and cream-filled items',
      'Cut fresh produce',
    ],

    allowedVenues: [
      'Home (point of production)',
      'Farmers markets',
      'Farm stands',
      'Craft fairs and bazaars',
      'Roadside stands',
      'Internet sales (NY delivery only)',
      'Community events',
      'Some retail stores (check specific rules)',
    ],

    labelRequirements: {
      required: [
        'Business name and address',
        'Product name',
        'Ingredients in descending order',
        'Net weight',
        'Allergen statement',
        'Home processor disclaimer',
      ],
      disclaimer: {
        text: 'Made in a private home not inspected by state or local health authority',
        placement: 'Clearly visible on label',
      },
    },

    specialRequirements: {
      acidifiedFoods: {
        notes: 'May require pH testing and process review',
        requirements: ['pH ≤ 4.6', 'Documentation of acidification process'],
      },
      fermentedFoods: {
        notes: 'May require additional training or process review',
        examples: ['Sauerkraut', 'Pickles', 'Kimchi'],
      },
      mapleSyrup: {
        notes: 'Must be properly graded according to NY standards',
        grading: 'Required for sale',
      },
    },

    resources: {
      website: 'https://agriculture.ny.gov/food-safety/home-processing',
      phone: '518-457-4492',
      email: 'food.safety@agriculture.ny.gov',
    },
  },

  // NYC specific rules (more restrictive)
  nyc: {
    notes: 'New York City has separate, more restrictive requirements',
    agency: 'NYC Department of Health and Mental Hygiene',
    requirements: [
      'May need Food Protection Certificate',
      'Additional permits for some products',
      'Check with NYC DOHMH for specific requirements',
    ],
    website: 'https://www1.nyc.gov/site/doh/business/food-operators/home-food-business.page',
  },

  general: {
    businessRegistration: {
      required: 'Depends on business structure',
      agency: 'New York Department of State',
      website: 'https://dos.ny.gov/',
    },
    salesTax: {
      rate: 0.04, // 4% state + local varies
      notes: 'Plus county/city taxes (NYC total ~8.875%)',
      collectOn: 'Most tangible goods, some exemptions for food',
      registration: 'Certificate of Authority from Tax Dept',
      url: 'https://www.tax.ny.gov/',
    },
    homeBasedBusiness: {
      zoning: 'Varies by municipality',
      notes: 'Check local zoning ordinances',
    },
  },
};

export default nyRules;
