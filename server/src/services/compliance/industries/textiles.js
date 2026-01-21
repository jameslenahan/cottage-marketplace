/**
 * Textiles & Fiber Arts Industry Compliance Rules
 * FTC Textile Rules and CPSIA for children's products
 */

export const textilesRules = {
  id: 'textiles',
  name: 'Textiles & Fiber Arts',
  icon: '🧵',

  description: `Handmade textile products including clothing, accessories, and home goods.
    Subject to FTC Textile Rules requiring fiber content disclosure and care labeling.`,

  allowed: [
    'Handknit/crocheted items',
    'Sewn clothing and accessories',
    'Quilts and blankets',
    'Hand-woven textiles',
    'Embroidered items',
    'Fabric accessories (bags, pouches)',
    'Home textiles (pillows, table linens)',
    'Pet accessories',
    'Baby items (with safety considerations)',
    'Upcycled/repurposed textile items',
    'Hats, scarves, and gloves',
    'Fabric toys (with safety compliance)',
  ],

  prohibited: [
    'Counterfeit branded items',
    'Items with trademarked logos without license',
    'Flammable sleepwear for children (without compliance)',
    "Children's items with choking hazards",
    'Items with drawstrings at neck (children under 12)',
    'Misrepresented fiber content',
    'Falsely labeled as organic without certification',
    'Products using protected designs without permission',
  ],

  requiredDisclosures: [
    'Fiber content (generic names, percentages)',
    'Country of origin',
    'Manufacturer/seller identification',
    'Care instructions (5 symbols or written)',
    'Size (for applicable garments)',
  ],

  safetyRequirements: [
    "Children's sleepwear must meet flammability standards (CPSC)",
    'No small parts on infant items (choking hazard)',
    'No drawstrings at hood/neck for children under 12',
    'Buttons must be securely attached on baby items',
    "Lead-free components for children's items",
    'No loose threads or ribbons on infant items',
    'Snaps and fasteners must be secure',
  ],

  categories: [
    { id: 'clothing', name: 'Clothing', examples: 'Dresses, shirts, pants' },
    { id: 'knitwear', name: 'Knitwear', examples: 'Sweaters, cardigans, hats' },
    { id: 'crochet', name: 'Crochet', examples: 'Amigurumi, blankets, accessories' },
    { id: 'quilts', name: 'Quilts & Blankets', examples: 'Quilts, throws, baby blankets' },
    { id: 'bags', name: 'Bags & Accessories', examples: 'Totes, pouches, wallets' },
    { id: 'home', name: 'Home Textiles', examples: 'Pillows, curtains, table linens' },
    { id: 'baby', name: 'Baby & Children', examples: 'Baby clothes, bibs, loveys' },
    { id: 'pet', name: 'Pet Items', examples: 'Pet beds, bandanas, toys' },
    { id: 'woven', name: 'Woven Items', examples: 'Scarves, towels, tapestries' },
    { id: 'embroidery', name: 'Embroidered Items', examples: 'Embroidered art, patches' },
    { id: 'other', name: 'Other', examples: 'Accessories, costumes' },
  ],

  // FTC Textile Rules
  fiberLabeling: {
    required: true,
    rules: [
      'List all fibers over 5% by generic name',
      'Percentages must be accurate within 3%',
      'Fibers under 5% listed as "other fiber(s)"',
      'Order by predominance (highest % first)',
      'Ornamentation excluded if under 5% and clearly visible',
    ],
    genericNames: [
      'Cotton', 'Wool', 'Silk', 'Linen', 'Polyester', 'Nylon',
      'Acrylic', 'Rayon', 'Spandex', 'Cashmere', 'Alpaca', 'Mohair',
      'Angora', 'Bamboo', 'Hemp', 'Modal', 'Tencel', 'Viscose',
    ],
    examples: [
      '100% Cotton',
      '80% Cotton, 20% Polyester',
      '60% Wool, 35% Nylon, 5% Other Fibers',
    ],
  },

  // Care labeling
  careLabeling: {
    required: true,
    methods: ['symbols', 'written', 'both'],
    categories: [
      { symbol: '🔆', category: 'Washing', examples: 'Machine wash cold, hand wash' },
      { symbol: '△', category: 'Bleaching', examples: 'Do not bleach, non-chlorine bleach' },
      { symbol: '⬜', category: 'Drying', examples: 'Tumble dry low, lay flat to dry' },
      { symbol: '♨️', category: 'Ironing', examples: 'Iron low, do not iron' },
      { symbol: '○', category: 'Professional Care', examples: 'Dry clean only' },
    ],
    rules: [
      'Must warn against procedures that may damage the product',
      'Instructions must be followed without damaging the product',
      'Permanent labels required for most garments',
    ],
  },

  // Children's products requirements (CPSIA)
  childrensProducts: {
    definition: 'Products designed/intended primarily for children 12 and under',
    requirements: [
      'Lead content limits (100ppm substrate, 90ppm surface)',
      'Third-party testing (may have small batch exemptions)',
      'CPSIA tracking labels (manufacturer, date, batch)',
      'Age grading',
      'Choking hazard warnings (small parts)',
    ],
    sleepwear: {
      sizes: '9 months to size 14',
      requirements: [
        'Must meet flammability standards OR',
        'Be tight-fitting (within 2 inches of body)',
        'Cannot be loose-fitting cotton/cotton blend',
      ],
      exempt: ['Diapers, underwear, infant items under 9 months'],
    },
    smallSellerExemption: {
      description: 'Some testing exemptions may apply for small batch producers',
      conditions: [
        'Gross revenue under $1 million annually',
        'Manufacture fewer than 7,500 units annually',
        'Use materials that have already been tested',
      ],
      note: 'Exemption from some testing only, not from safety standards',
    },
  },

  // Fields required during product submission
  requiredFields: [
    'name',
    'category',
    'fiberContent',
    'careInstructions',
    'countryOfOrigin',
    'forChildren',
  ],

  optionalFields: [
    'size',
    'color',
    'dimensions',
    'ageRange',
    'machineWashable',
  ],

  detailsSchema: {
    fiberContent: { type: 'array', required: true, description: 'Fiber types and percentages' },
    careInstructions: { type: 'string', required: true, description: 'Care label text or symbols' },
    countryOfOrigin: { type: 'string', required: true, description: 'Where product was made' },
    forChildren: { type: 'boolean', required: true, description: 'Is this for children under 12?' },
    ageRange: { type: 'string', required: false, description: 'Target age range if for children' },
    size: { type: 'string', required: false, description: 'Size designation' },
    dimensions: { type: 'object', required: false, description: 'Length, width, etc.' },
    color: { type: 'string', required: false },
    isSleepwear: { type: 'boolean', required: false, description: 'Is this sleepwear for children?' },
    tightFitting: { type: 'boolean', required: false, description: 'If sleepwear, is it tight-fitting?' },
  },
};

export default textilesRules;
