/**
 * Food Industry Compliance Rules
 * Cottage food operations - non-hazardous food products made in home kitchens
 */

export const foodRules = {
  id: 'food',
  name: 'Food & Beverage',
  icon: '🍞',

  description: `Cottage food operations produce non-hazardous food products in a home
    kitchen for direct sale to consumers. Products must not require time/temperature
    control for safety (non-TCS foods).`,

  allowed: [
    'Baked goods (breads, cookies, cakes, muffins, pastries)',
    'Candies and confections (non-hazardous)',
    'Jams, jellies, and preserves (meeting FDA standards)',
    'Dried fruits and vegetables',
    'Dry herbs, seasonings, and spice mixes',
    'Granola, trail mixes, and dry cereals',
    'Roasted nuts (coated or plain)',
    'Popcorn and popcorn products',
    'Vinegars and flavored vinegars',
    'Roasted coffee beans (whole or ground)',
    'Dry baking mixes',
    'Fruit pies (varies by state)',
    'Cotton candy',
    'Chocolate-covered non-perishables',
    'Honey (with proper labeling)',
    'Maple syrup (with grading)',
  ],

  prohibited: [
    'Beverages (including cider, coffee drinks, smoothies)',
    'Meat, poultry, or fish products',
    'Dairy products requiring refrigeration',
    'Cheesecakes and cream-filled pastries',
    'Custard or cream pies',
    'Fresh salsa and sauces',
    'Canned vegetables (except jams/jellies)',
    'Fruit butters (apple butter, pumpkin butter) - varies by state',
    'Products with fresh/frozen fruit toppings',
    'Anything requiring refrigeration',
    'Potentially hazardous (TCS) foods',
    'Fermented foods (varies by state)',
    'CBD/THC-infused products',
    'Alcoholic products',
    'Raw milk products',
  ],

  requiredDisclosures: [
    'Business name and physical address (no P.O. boxes)',
    'Product name',
    'Ingredients list in descending order by weight',
    'Sub-ingredients for compound ingredients',
    'Net weight or volume with metric equivalent',
    'Allergen statement (Big 8/9 allergens)',
    'Cottage food disclaimer statement',
    'Date of production or best-by date (varies by state)',
  ],

  safetyRequirements: [
    'Products must be non-hazardous (shelf-stable at room temperature)',
    'No potentially hazardous ingredients without proper processing',
    'Proper pH levels for preserved products (jams/jellies ≤ 4.6)',
    'Water activity below 0.85 for shelf stability',
    'No bare-hand contact with ready-to-eat foods',
    'Produced in sanitary conditions',
    'No pets in kitchen during production',
    'Separate production from domestic activities',
  ],

  categories: [
    { id: 'baked_goods', name: 'Baked Goods', examples: 'Breads, cookies, cakes' },
    { id: 'cookies', name: 'Cookies & Bars', examples: 'Chocolate chip, brownies, blondies' },
    { id: 'cakes', name: 'Cakes & Cupcakes', examples: 'Layer cakes, cupcakes, pound cakes' },
    { id: 'breads', name: 'Breads', examples: 'Loaves, rolls, baguettes' },
    { id: 'pastries', name: 'Pastries', examples: 'Croissants, danishes, scones' },
    { id: 'candies', name: 'Candies & Confections', examples: 'Fudge, brittle, caramels' },
    { id: 'jams_jellies', name: 'Jams & Jellies', examples: 'Fruit preserves, marmalades' },
    { id: 'dried_goods', name: 'Dried Goods', examples: 'Dried fruits, jerky (some states)' },
    { id: 'granola', name: 'Granola & Cereals', examples: 'Granola, muesli, trail mix' },
    { id: 'nuts', name: 'Nuts & Seeds', examples: 'Roasted nuts, flavored seeds' },
    { id: 'spices', name: 'Spices & Seasonings', examples: 'Spice blends, rubs, herbs' },
    { id: 'coffee', name: 'Coffee & Tea', examples: 'Roasted beans, tea blends' },
    { id: 'honey', name: 'Honey & Syrups', examples: 'Raw honey, infused honey, maple syrup' },
    { id: 'other', name: 'Other', examples: 'Popcorn, cotton candy' },
  ],

  allergens: {
    major: [
      { id: 'milk', name: 'Milk', includes: ['butter', 'cheese', 'cream', 'whey', 'casein', 'lactose'] },
      { id: 'eggs', name: 'Eggs', includes: ['albumin', 'globulin', 'lysozyme', 'mayonnaise'] },
      { id: 'wheat', name: 'Wheat', includes: ['flour', 'bread crumbs', 'semolina', 'spelt'] },
      { id: 'peanuts', name: 'Peanuts', includes: ['peanut butter', 'peanut oil', 'groundnuts'] },
      { id: 'soybeans', name: 'Soybeans', includes: ['soy sauce', 'tofu', 'edamame', 'miso'] },
      { id: 'fish', name: 'Fish', includes: ['anchovies', 'fish sauce', 'omega-3'] },
      { id: 'shellfish', name: 'Shellfish', includes: ['shrimp', 'crab', 'lobster', 'clams'] },
      { id: 'tree_nuts', name: 'Tree Nuts', includes: ['almonds', 'cashews', 'walnuts', 'pecans'] },
      { id: 'sesame', name: 'Sesame', includes: ['tahini', 'sesame oil', 'sesame seeds'] },
    ],
    treeNutVarieties: [
      'almonds', 'cashews', 'walnuts', 'pecans', 'pistachios',
      'macadamia nuts', 'brazil nuts', 'hazelnuts', 'chestnuts', 'pine nuts',
    ],
  },

  defaultDisclaimer: 'Made in a home kitchen that is not subject to routine government food safety inspection.',

  // Fields required during product submission
  requiredFields: [
    'name',
    'category',
    'ingredients',
    'allergens',
    'netWeight',
    'netWeightUnit',
  ],

  // Optional but recommended fields
  optionalFields: [
    'shelfLife',
    'storageInstructions',
    'servingSize',
    'nutritionFacts',
  ],

  detailsSchema: {
    ingredients: { type: 'array', required: true, description: 'List of ingredients' },
    allergens: { type: 'array', required: true, description: 'Allergens present' },
    netWeight: { type: 'number', required: true, description: 'Net weight value' },
    netWeightUnit: { type: 'string', required: true, enum: ['oz', 'lb', 'g', 'kg'], description: 'Weight unit' },
    shelfLife: { type: 'string', required: false, description: 'Expected shelf life' },
    storageInstructions: { type: 'string', required: false, description: 'How to store' },
    productionDate: { type: 'date', required: false, description: 'Date of production' },
  },
};

export default foodRules;
