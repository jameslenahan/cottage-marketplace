/**
 * Bath & Body Products Industry Compliance Rules
 * FDA cosmetics regulations and safety requirements
 */

export const bathBodyRules = {
  id: 'bath_body',
  name: 'Bath & Body',
  icon: '🧼',

  description: `Handmade bath and body products including soaps, lotions, balms, and scrubs.
    Products are regulated by the FDA as either cosmetics or drugs depending on their
    intended use and claims made.`,

  allowed: [
    'Bar soaps (cold process, hot process, melt & pour)',
    'Liquid soaps',
    'Bath bombs and fizzies',
    'Sugar and salt scrubs',
    'Body butters and lotions',
    'Lip balms (without drug claims)',
    'Solid perfumes',
    'Body oils',
    'Shampoo bars (cosmetic, not medicinal)',
    'Beard oils and balms',
    'Hand salves',
    'Massage oils',
    'Bath salts',
    'Shower steamers',
    'Whipped body butter',
  ],

  prohibited: [
    'Products with drug claims (treats, cures, prevents)',
    'Anti-acne products (drug claims)',
    'Sunscreens (FDA drug regulation)',
    'Anti-aging claims products',
    'Products claiming to treat eczema, psoriasis, etc.',
    'Antibacterial soaps (drug claims)',
    'Products for internal use',
    'Products with unsafe preservative levels',
    'Products using colorants not approved for cosmetics',
    'Products with claims about affecting body structure/function',
    'Teeth whitening products',
    'Products claiming SPF protection',
  ],

  requiredDisclosures: [
    'Product identity/name',
    'Net weight or volume',
    'Business name and address',
    'Ingredient list in INCI format (descending order)',
    'Warning statements where required',
    'Directions for use (if not obvious)',
  ],

  safetyRequirements: [
    'All colorants must be FDA-approved for cosmetics',
    'Fragrances must be skin-safe at usage levels',
    'Products containing water need preservatives',
    'pH must be skin-appropriate (typically 4.5-7)',
    'No contaminated or rancid oils',
    'Proper sanitation during production',
    'No cross-contamination with allergens',
    'Test batches for stability',
  ],

  categories: [
    { id: 'bar_soap', name: 'Bar Soaps', examples: 'Cold process, hot process, melt & pour' },
    { id: 'liquid_soap', name: 'Liquid Soaps', examples: 'Hand soap, body wash' },
    { id: 'bath_bombs', name: 'Bath Bombs & Fizzies', examples: 'Bath bombs, shower steamers' },
    { id: 'scrubs', name: 'Scrubs & Exfoliants', examples: 'Sugar scrubs, salt scrubs' },
    { id: 'lotions', name: 'Lotions & Creams', examples: 'Body lotion, hand cream' },
    { id: 'body_butter', name: 'Body Butters', examples: 'Whipped butter, solid butter' },
    { id: 'lip_products', name: 'Lip Products', examples: 'Lip balm, lip scrub' },
    { id: 'oils', name: 'Body & Massage Oils', examples: 'Body oil, massage oil, beard oil' },
    { id: 'bath_salts', name: 'Bath Salts & Soaks', examples: 'Epsom salts, milk baths' },
    { id: 'hair_care', name: 'Hair Care', examples: 'Shampoo bars, conditioner bars' },
    { id: 'other', name: 'Other', examples: 'Perfumes, deodorants' },
  ],

  // CRITICAL: Cosmetic vs Drug distinction
  regulatoryNotes: {
    cosmetic: {
      definition: 'Cleanses, beautifies, promotes attractiveness, or alters appearance',
      examples: ['moisturizing lip balm', 'cleansing soap', 'body lotion', 'perfume'],
      claims: ['moisturizing', 'cleansing', 'beautifying', 'softening'],
    },
    drug: {
      definition: 'Treats, prevents, cures, or affects structure/function of body',
      examples: ['anti-acne soap', 'sunscreen', 'anti-dandruff shampoo', 'cold sore treatment'],
      claims: ['treats', 'cures', 'prevents', 'heals', 'reduces inflammation'],
    },
    warning: 'Making drug claims without FDA approval is illegal and can result in serious penalties',
  },

  // INCI naming requirements
  inciRequirements: {
    required: true,
    description: 'International Nomenclature of Cosmetic Ingredients',
    rules: [
      'List ingredients in descending order by weight',
      'Use standardized INCI names',
      'Ingredients under 1% can be in any order',
      'Fragrance can be listed as "Fragrance" or "Parfum"',
      'Colorants listed by CI number or common name',
    ],
    examples: {
      'olive oil': 'Olea Europaea (Olive) Fruit Oil',
      'coconut oil': 'Cocos Nucifera (Coconut) Oil',
      'shea butter': 'Butyrospermum Parkii (Shea) Butter',
      'water': 'Aqua',
      'lye (reacted)': 'Sodium Hydroxide (in soap: Sodium Olivate, etc.)',
      'lavender essential oil': 'Lavandula Angustifolia (Lavender) Oil',
    },
  },

  // Common ingredients that require caution
  cautionIngredients: [
    { ingredient: 'essential oils', note: 'Use at safe dilution rates, some phototoxic' },
    { ingredient: 'fragrance oils', note: 'Must be skin-safe, check IFRA guidelines' },
    { ingredient: 'colorants', note: 'Must be FDA-approved for cosmetic use' },
    { ingredient: 'preservatives', note: 'Required in water-containing products' },
    { ingredient: 'exfoliants', note: 'Physical exfoliants should not be too abrasive' },
  ],

  // Fields required during product submission
  requiredFields: [
    'name',
    'category',
    'ingredients',
    'netWeight',
    'netWeightUnit',
  ],

  optionalFields: [
    'scentDescription',
    'skinType',
    'directions',
    'warnings',
    'shelfLife',
  ],

  detailsSchema: {
    ingredients: { type: 'array', required: true, description: 'INCI ingredient list' },
    netWeight: { type: 'number', required: true, description: 'Net weight/volume value' },
    netWeightUnit: { type: 'string', required: true, enum: ['oz', 'fl oz', 'g', 'ml'], description: 'Unit' },
    scent: { type: 'string', required: false, description: 'Fragrance description' },
    colorants: { type: 'array', required: false, description: 'FDA-approved colorants used' },
    preservative: { type: 'string', required: false, description: 'Preservative used (if water-based)' },
    skinType: { type: 'string', required: false, enum: ['all', 'dry', 'oily', 'sensitive', 'normal'] },
    vegan: { type: 'boolean', required: false },
    directions: { type: 'string', required: false, description: 'Usage directions' },
    warnings: { type: 'string', required: false, description: 'Any warnings or precautions' },
  },
};

export default bathBodyRules;
