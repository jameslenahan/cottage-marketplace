/**
 * Industry Rules Index
 * Exports all industry compliance rules
 */

import { foodRules } from './food.js';
import { candleRules } from './candles.js';
import { bathBodyRules } from './bathBody.js';
import { textilesRules } from './textiles.js';
import { woodworkingRules } from './woodworking.js';

// All industry rules
export const industries = {
  food: foodRules,
  candles: candleRules,
  bath_body: bathBodyRules,
  textiles: textilesRules,
  woodworking: woodworkingRules,
};

// Get industry by ID
export const getIndustry = (industryId) => {
  return industries[industryId] || null;
};

// Get all industry IDs
export const getIndustryIds = () => {
  return Object.keys(industries);
};

// Get industry list for display
export const getIndustryList = () => {
  return Object.values(industries).map((industry) => ({
    id: industry.id,
    name: industry.name,
    icon: industry.icon,
    description: industry.description,
  }));
};

// Get categories for an industry
export const getIndustryCategories = (industryId) => {
  const industry = industries[industryId];
  return industry?.categories || [];
};

// Validate industry exists
export const isValidIndustry = (industryId) => {
  return industryId in industries;
};

export {
  foodRules,
  candleRules,
  bathBodyRules,
  textilesRules,
  woodworkingRules,
};

export default industries;
