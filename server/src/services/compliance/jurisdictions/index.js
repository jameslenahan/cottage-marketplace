/**
 * Jurisdiction Rules Index
 * Exports all jurisdiction compliance rules
 */

import { federalRules, getFederalRulesForIndustry } from './federal.js';
import { ctRules } from './states/CT.js';
import { nyRules } from './states/NY.js';
import { maRules } from './states/MA.js';

// All state rules
export const states = {
  CT: ctRules,
  NY: nyRules,
  MA: maRules,
};

// Get state rules by abbreviation
export const getStateRules = (stateCode) => {
  return states[stateCode?.toUpperCase()] || null;
};

// Get all supported states
export const getSupportedStates = () => {
  return Object.keys(states);
};

// Get state list for display
export const getStateList = () => {
  return Object.values(states).map((state) => ({
    id: state.id,
    name: state.name,
    abbreviation: state.abbreviation,
  }));
};

// Check if state is supported
export const isStateSupported = (stateCode) => {
  return stateCode?.toUpperCase() in states;
};

// Get combined rules for a state + industry
export const getJurisdictionRules = (stateCode, industry) => {
  const stateRules = getStateRules(stateCode);
  const federal = getFederalRulesForIndustry(industry);

  return {
    state: stateRules,
    federal,
  };
};

// Get food-specific rules for a state
export const getFoodRulesForState = (stateCode) => {
  const stateRules = getStateRules(stateCode);
  if (!stateRules?.food) return null;

  return {
    state: stateRules.food,
    federal: federalRules.food,
    childrensProducts: federalRules.childrensProducts,
  };
};

// Get label requirements for state + industry
export const getLabelRequirements = (stateCode, industry) => {
  const stateRules = getStateRules(stateCode);

  if (industry === 'food' && stateRules?.food?.labelRequirements) {
    return {
      state: stateRules.food.labelRequirements,
      federal: federalRules.food,
    };
  }

  // For other industries, return federal requirements
  return {
    federal: getFederalRulesForIndustry(industry),
  };
};

export {
  federalRules,
  getFederalRulesForIndustry,
  ctRules,
  nyRules,
  maRules,
};

export default {
  federal: federalRules,
  states,
  getStateRules,
  getSupportedStates,
  getJurisdictionRules,
};
