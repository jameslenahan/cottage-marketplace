/**
 * Woodworking Industry Compliance Rules
 * CPSC safety standards for children's products
 */

export const woodworkingRules = {
  id: 'woodworking',
  name: 'Woodworking',
  icon: '🪵',

  description: `Handcrafted wood products including furniture, toys, home goods, and
    decorative items. Products for children subject to CPSC safety standards.`,

  allowed: [
    'Small furniture (stools, shelves, tables)',
    'Home décor (signs, wall art, frames)',
    'Kitchen items (cutting boards, utensils, bowls)',
    'Toys and games (with safety compliance)',
    'Jewelry and accessories',
    'Garden items (planters, signs)',
    'Pet items (beds, feeders)',
    'Organization items (boxes, trays)',
    'Seasonal/holiday decorations',
    'Custom/commissioned pieces',
    'Turned items (bowls, pens, spindles)',
    'Carved items',
  ],

  prohibited: [
    'Cribs or infant sleep products (strict CPSC regulations)',
    'Items with lead-containing finishes for children',
    'Toys with small parts for under 3 (choking hazard)',
    'Items with sharp points/edges for children',
    'Products with toxic wood species for food/children',
    'Unfinished food-contact items (must be food-safe)',
    'Bunk beds (strict safety standards)',
    'High chairs (strict safety standards)',
    "Children's furniture without stability testing",
  ],

  requiredDisclosures: [
    'Maker/business identification',
    'Wood species used',
    'Finish type (especially for food/children\'s items)',
    'Dimensions',
    'Weight capacity (for furniture)',
    'Care instructions',
    'Age appropriateness (for toys)',
    'Safety warnings (if applicable)',
  ],

  safetyRequirements: [
    'No sharp edges on children\'s items',
    'No small detachable parts for children under 3',
    'Finishes must be fully cured before use',
    'Food-safe finishes on food-contact items',
    'Lead-free finishes on children\'s items',
    'Sturdy construction (no tip hazards)',
    'Smooth surfaces (no splinters)',
    'Proper sanding and finishing',
  ],

  categories: [
    { id: 'furniture', name: 'Furniture', examples: 'Tables, chairs, shelves, stools' },
    { id: 'decor', name: 'Home Décor', examples: 'Signs, wall art, frames, clocks' },
    { id: 'kitchen', name: 'Kitchen Items', examples: 'Cutting boards, utensils, bowls' },
    { id: 'toys', name: 'Toys & Games', examples: 'Building blocks, puzzles, cars' },
    { id: 'jewelry', name: 'Jewelry & Accessories', examples: 'Earrings, rings, hair clips' },
    { id: 'garden', name: 'Garden & Outdoor', examples: 'Planters, birdhouses, signs' },
    { id: 'organization', name: 'Organization', examples: 'Boxes, trays, desk organizers' },
    { id: 'turned', name: 'Turned Items', examples: 'Bowls, pens, bottle stoppers' },
    { id: 'carved', name: 'Carved Items', examples: 'Sculptures, spoons, figurines' },
    { id: 'pet', name: 'Pet Items', examples: 'Pet beds, feeders, toys' },
    { id: 'seasonal', name: 'Seasonal/Holiday', examples: 'Ornaments, decorations' },
    { id: 'other', name: 'Other', examples: 'Custom pieces, specialty items' },
  ],

  // Wood species safety information
  woodSafety: {
    toxic: [
      { species: 'Yew', notes: 'All parts toxic, avoid' },
      { species: 'Oleander', notes: 'Extremely toxic' },
      { species: 'Manchineel', notes: 'Highly toxic sap' },
    ],
    sensitizers: [
      { species: 'Western Red Cedar', notes: 'Respiratory sensitizer' },
      { species: 'Cocobolo', notes: 'Strong sensitizer, many allergic reactions' },
      { species: 'Rosewood', notes: 'Common sensitizer' },
      { species: 'Padauk', notes: 'Dust can cause reactions' },
      { species: 'Teak', notes: 'Can cause dermatitis' },
    ],
    foodSafe: [
      'Maple (hard maple preferred)',
      'Cherry',
      'Walnut (note: nut allergen)',
      'Beech',
      'Teak (sealed)',
      'Olive',
      'Bamboo',
      'Oak (white oak only)',
    ],
    notFoodSafe: [
      'Pressure-treated wood',
      'Plywood/MDF',
      'Exotic woods with sensitizing properties',
      'Any wood with toxic properties',
    ],
  },

  // Finish safety information
  finishes: {
    foodSafe: [
      { name: 'Mineral oil', notes: 'Food-grade only, needs reapplication' },
      { name: 'Beeswax', notes: 'Often combined with mineral oil' },
      { name: 'Coconut oil', notes: 'Can go rancid over time' },
      { name: 'Walnut oil', notes: 'Allergen warning required!' },
      { name: 'Shellac', notes: 'Food-safe when fully cured' },
      { name: 'Pure tung oil', notes: 'When fully cured (not "tung oil finish")' },
    ],
    childSafe: [
      { name: 'Water-based finishes', notes: 'When fully cured' },
      { name: 'Natural oils', notes: 'Mineral oil, beeswax' },
      { name: 'Milk paint', notes: 'Non-toxic, no VOCs' },
      { name: 'Shellac', notes: 'When fully cured' },
    ],
    avoid: [
      { name: 'Lead-based paints', notes: 'Never use, especially for children' },
      { name: 'Uncured finishes', notes: 'All finishes must fully cure before use' },
      { name: 'Exterior stains/finishes', notes: 'Not for food or children' },
      { name: 'Pressure-treated wood', notes: 'Contains chemicals' },
    ],
    cureTime: 'Most finishes require 30 days to fully cure and become food/child safe',
  },

  // CPSIA requirements for children's products
  childrensProducts: {
    definition: 'Products designed/intended primarily for children 12 and under',
    requirements: [
      'Lead content limits (100ppm substrate, 90ppm surface coating)',
      'Third-party testing (small batch exemptions may apply)',
      'CPSIA tracking labels (manufacturer, date, batch number)',
      'ASTM F963 toy safety standard',
      'Age grading',
      'Choking hazard warnings',
    ],
    exemptions: [
      'Unfinished/untreated wood generally exempt from lead testing',
      'Small batch manufacturers may qualify for testing exemptions',
      'Natural materials without added treatments',
    ],
    smallBatchExemption: {
      conditions: [
        'Gross revenue under $1 million annually',
        'Manufacture fewer than 7,500 units annually',
        'Product is handmade',
        'Uses materials previously tested or exempt',
      ],
      note: 'Exemption from third-party testing only, not from meeting safety standards',
    },
  },

  // Fields required during product submission
  requiredFields: [
    'name',
    'category',
    'woodSpecies',
    'finishType',
    'forChildren',
    'foodContact',
  ],

  optionalFields: [
    'dimensions',
    'weight',
    'weightCapacity',
    'careInstructions',
    'ageRange',
  ],

  detailsSchema: {
    woodSpecies: { type: 'array', required: true, description: 'Wood types used' },
    finishType: { type: 'string', required: true, description: 'Finish applied' },
    forChildren: { type: 'boolean', required: true, description: 'For children under 12?' },
    ageRange: { type: 'string', required: false, description: 'Target age if for children' },
    foodContact: { type: 'boolean', required: true, description: 'Will contact food?' },
    dimensions: {
      type: 'object',
      required: false,
      properties: {
        length: { type: 'number' },
        width: { type: 'number' },
        height: { type: 'number' },
        unit: { type: 'string', enum: ['in', 'cm'] },
      },
    },
    weight: { type: 'number', required: false, description: 'Weight in lbs' },
    weightCapacity: { type: 'number', required: false, description: 'Max weight capacity in lbs' },
    careInstructions: { type: 'string', required: false },
    joinery: { type: 'string', required: false, description: 'Joinery methods used' },
    handmade: { type: 'boolean', required: false, default: true },
  },
};

export default woodworkingRules;
