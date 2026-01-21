/**
 * Candles & Home Fragrance Industry Compliance Rules
 * CPSC fire safety regulations and labeling requirements
 */

export const candleRules = {
  id: 'candles',
  name: 'Candles & Home Fragrance',
  icon: '🕯️',

  description: `Handmade candles and home fragrance products including container candles,
    pillar candles, wax melts, and reed diffusers. Must meet fire safety standards
    and include appropriate warning labels.`,

  allowed: [
    'Container candles (glass, tin, ceramic)',
    'Pillar candles',
    'Votive candles',
    'Taper candles',
    'Tealight candles',
    'Wax melts and tarts',
    'Wax sachets',
    'Reed diffusers',
    'Room sprays (cosmetic regs may apply)',
    'Candle accessories (snuffers, trays, wick trimmers)',
    'Car fresheners',
    'Scented ornaments',
  ],

  prohibited: [
    'Candles with unsafe containers (thin glass, plastic)',
    'Lead-core wicks (banned since 2003)',
    'Zinc-core wicks exceeding CPSC limits',
    'Candles with embedded flammable decorations',
    'Gel candles without proper testing',
    'Candles marketed with health/aromatherapy claims',
    'Candles with fragrance loads exceeding safe limits',
    'Unlabeled fragrance oils',
    'Candles with small parts (choking hazard for children)',
  ],

  requiredDisclosures: [
    'Maker/business name and contact information',
    'Product name',
    'Net weight of wax',
    'Burn time (if stated, must be accurate)',
    'Fire safety warning label (required)',
    'Fragrance disclosure (recommended)',
    'Container material',
    'Wick type',
  ],

  safetyRequirements: [
    'Use only wicks rated for container diameter',
    'Maximum fragrance load 10-12% depending on wax type',
    'Proper wick centering and sizing',
    'Appropriate container that can withstand heat',
    'No lead-core wicks (banned since 2003)',
    'Zinc-core wicks must meet CPSC limits if used',
    'Test burn each batch for safety',
    'Ensure proper burn pool formation',
  ],

  categories: [
    { id: 'container_candles', name: 'Container Candles', examples: 'Jars, tins, vessels' },
    { id: 'pillar_candles', name: 'Pillar Candles', examples: 'Free-standing pillars' },
    { id: 'votive_candles', name: 'Votive Candles', examples: 'Small votive cups' },
    { id: 'taper_candles', name: 'Taper Candles', examples: 'Dinner candles, tapers' },
    { id: 'tealight_candles', name: 'Tealight Candles', examples: 'Tea lights' },
    { id: 'wax_melts', name: 'Wax Melts & Tarts', examples: 'Wickless melts for warmers' },
    { id: 'reed_diffusers', name: 'Reed Diffusers', examples: 'Oil diffusers with reeds' },
    { id: 'room_sprays', name: 'Room Sprays', examples: 'Aerosol-free sprays' },
    { id: 'other', name: 'Other', examples: 'Sachets, car fresheners' },
  ],

  requiredWarningLabel: `WARNING: To prevent fire and serious injury:
• Burn candle within sight
• Keep away from drafts and vibrations
• Keep out of reach of children and pets
• Never burn candle on or near anything that can catch fire
• Trim wick to 1/4 inch before lighting
• Do not burn for more than 4 hours at a time
• Stop use when 1/2 inch of wax remains`,

  waxTypes: {
    soy: {
      maxFragranceLoad: 0.10,
      notes: 'Lower throw, cleaner burn, longer burn time',
      meltPoint: '120-180°F',
    },
    paraffin: {
      maxFragranceLoad: 0.12,
      notes: 'Strong throw, traditional, wider temp range',
      meltPoint: '130-150°F',
    },
    coconut: {
      maxFragranceLoad: 0.10,
      notes: 'Creamy appearance, clean burn',
      meltPoint: '100-107°F',
    },
    beeswax: {
      maxFragranceLoad: 0.06,
      notes: 'Natural honey scent, often unscented',
      meltPoint: '144-149°F',
    },
    palm: {
      maxFragranceLoad: 0.10,
      notes: 'Crystal patterns, hard wax',
      meltPoint: '140-145°F',
    },
    blend: {
      maxFragranceLoad: 0.10,
      notes: 'Varies by blend ratio',
      meltPoint: 'Varies',
    },
  },

  wickTypes: [
    { id: 'cotton', name: 'Cotton Core', safe: true, notes: 'Most common, safe' },
    { id: 'wood', name: 'Wood Wick', safe: true, notes: 'Crackling sound, wider flame' },
    { id: 'hemp', name: 'Hemp Core', safe: true, notes: 'Natural option' },
    { id: 'paper', name: 'Paper Core', safe: true, notes: 'Flat braided' },
    { id: 'zinc', name: 'Zinc Core', safe: 'conditional', notes: 'Must meet CPSC limits' },
    { id: 'lead', name: 'Lead Core', safe: false, notes: 'BANNED - never use' },
  ],

  // Fields required during product submission
  requiredFields: [
    'name',
    'category',
    'waxType',
    'wickType',
    'containerType',
    'netWeight',
    'fragranced',
  ],

  optionalFields: [
    'fragranceNotes',
    'burnTime',
    'dimensions',
    'color',
  ],

  detailsSchema: {
    waxType: { type: 'string', required: true, enum: ['soy', 'paraffin', 'coconut', 'beeswax', 'palm', 'blend'] },
    wickType: { type: 'string', required: true, enum: ['cotton', 'wood', 'hemp', 'paper', 'zinc'] },
    containerType: { type: 'string', required: true, description: 'glass, tin, ceramic, etc.' },
    containerMaterial: { type: 'string', required: false },
    netWeight: { type: 'number', required: true, description: 'Weight of wax in oz' },
    fragranced: { type: 'boolean', required: true },
    fragranceLoad: { type: 'number', required: false, description: 'Percentage of fragrance (0-12)' },
    fragranceNotes: { type: 'string', required: false, description: 'Scent description' },
    burnTime: { type: 'number', required: false, description: 'Estimated burn time in hours' },
    diameter: { type: 'number', required: false, description: 'Container diameter in inches' },
    height: { type: 'number', required: false, description: 'Container height in inches' },
  },
};

export default candleRules;
