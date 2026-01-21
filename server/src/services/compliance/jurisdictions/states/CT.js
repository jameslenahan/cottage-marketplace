/**
 * Connecticut State Compliance Rules
 * Cottage food and other home-based business regulations
 */

export const ctRules = {
  id: 'CT',
  name: 'Connecticut',
  abbreviation: 'CT',

  food: {
    law: 'CGS §21a-62a through §21a-62h',
    programName: 'Cottage Food Operation',

    licensing: {
      required: true,
      type: 'Cottage Food License',
      agency: 'Connecticut Department of Consumer Protection (DCP)',
      fee: 50, // Annual fee in dollars
      requirements: [
        'Annual cottage food license from CT DCP ($50 fee)',
        'ANAB-accredited food handler training required',
        'Annual well water testing if on private well',
        'Local zoning approval required',
        'Must be at least 18 years old',
      ],
      renewalPeriod: 'Annual',
      applicationUrl: 'https://portal.ct.gov/dcp/food-and-standards-division/cottage-food/cottage-food-home',
    },

    salesLimits: {
      maxAnnualGross: 50000,
      salesType: 'Direct-to-consumer only',
      restrictions: [
        'Maximum $50,000 gross annual sales',
        'Direct-to-consumer sales only',
        'No wholesale, consignment, or retail stores',
        'In-person delivery required (no mail shipping)',
        'Sales to CT residents only',
        'Cannot use third-party delivery apps',
        'No internet-only sales (must have in-person pickup option)',
      ],
    },

    productionRules: [
      'Production only in licensed home kitchen',
      'No pets during production',
      'No children under 12 during production',
      'No concurrent domestic activities during production',
      'Only licensed operator may handle food',
      'Must follow Good Manufacturing Practices',
      'Kitchen must be clean and sanitary',
    ],

    allowedProducts: {
      list: [
        'Baked goods without cream/custard fillings',
        'Candies and confections (non-hazardous)',
        'Jams, jellies, preserves (meeting FDA 21CFR150 standards)',
        'Fruit pies without custard',
        'Cookies, brownies, bars',
        'Breads and rolls',
        'Granola and cereal mixes',
        'Dry spice blends and seasonings',
        'Dried pasta',
        'Popcorn',
        'Cotton candy',
        'Roasted nuts',
        'Chocolate-covered non-perishables',
        'Honey (unprocessed)',
      ],
      notes: 'Jams/jellies must meet FDA 21CFR150 standard for water activity and pH',
    },

    prohibitedProducts: [
      'Potentially hazardous foods (TCS foods)',
      'Cream or custard-filled baked goods',
      'Cream pies, cheesecakes',
      'Fresh salsa or sauces',
      'Fermented foods (pickles, kimchi, sauerkraut)',
      'Beverages of any kind',
      'Canned foods (except jams/jellies)',
      'Meat, poultry, fish products',
      'Dairy products',
      'Acidified foods (other than jams/jellies)',
      'Cut fresh fruits or vegetables',
    ],

    allowedVenues: [
      'Home (point of production)',
      'Farmers markets (CT-based)',
      'Local fairs and festivals',
      'Charitable organization functions',
      'Online ordering (with in-person delivery only)',
    ],

    labelRequirements: {
      required: [
        'Business name',
        'Physical address (no P.O. boxes)',
        'Product name',
        'Ingredients in descending order by weight',
        'Sub-ingredients for prepared items',
        'Net weight with metric equivalent',
        'Allergen statement',
        'Required cottage food disclaimer',
      ],
      disclaimer: {
        text: 'Made in a Cottage Food Operation that is not Subject to Routine Government Food Safety Inspection.',
        minFontSize: '10-point minimum',
        placement: 'Clearly visible on label',
      },
    },

    resources: {
      website: 'https://portal.ct.gov/dcp/food-and-standards-division/cottage-food/cottage-food-home',
      phone: '860-713-6100',
      email: 'dcp.foodcompliance@ct.gov',
    },
  },

  // Non-food industries - CT doesn't have specific cottage industry laws
  // but general business registration may apply
  general: {
    businessRegistration: {
      required: 'May be required depending on business structure',
      agency: 'Connecticut Secretary of State',
      website: 'https://portal.ct.gov/SOTS',
    },
    salesTax: {
      rate: 0.0635, // 6.35%
      collectOn: 'Most tangible goods',
      registration: 'Required if selling taxable goods',
      url: 'https://portal.ct.gov/DRS',
    },
    homeBasedBusiness: {
      zoning: 'Check local zoning regulations',
      notes: 'May need home occupation permit from municipality',
    },
  },
};

export default ctRules;
