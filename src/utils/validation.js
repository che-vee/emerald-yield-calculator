const { PROPERTY_VALIDATION, FINANCIAL_VALIDATION } = require('../config/constants');

/**
 * Validation result object
 * @typedef {Object} ValidationResult
 * @property {boolean} isValid - Whether validation passed
 * @property {string|null} error - Error message if validation failed
 */

/**
 * Validate email address format
 * @param {string} email - Email address to validate
 * @returns {ValidationResult}
 */
function validateEmail(email) {
  if (!email || typeof email !== 'string') {
    return { isValid: false, error: 'Email is required' };
  }

  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(email.trim())) {
    return { isValid: false, error: 'Invalid email address format' };
  }

  return { isValid: true, error: null };
}

/**
 * Validate purchase price
 * @param {*} value - Purchase price to validate
 * @returns {ValidationResult}
 */
function validatePurchasePrice(value) {
  if (value == null || value === '' || isNaN(value)) {
    return { isValid: false, error: 'Purchase price is required' };
  }

  const price = Number(value);
  if (price < FINANCIAL_VALIDATION.PURCHASE_PRICE.MIN) {
    return { isValid: false, error: `Purchase price must be at least €${FINANCIAL_VALIDATION.PURCHASE_PRICE.MIN}` };
  }

  return { isValid: true, error: null };
}

/**
 * Validate monthly rent
 * @param {*} value - Monthly rent to validate
 * @returns {ValidationResult}
 */
function validateMonthlyRent(value) {
  if (value == null || value === '' || isNaN(value)) {
    return { isValid: false, error: 'Monthly rent is required' };
  }

  const rent = Number(value);
  if (rent < FINANCIAL_VALIDATION.MONTHLY_RENT.MIN) {
    return { isValid: false, error: `Monthly rent must be at least €${FINANCIAL_VALIDATION.MONTHLY_RENT.MIN}` };
  }

  return { isValid: true, error: null };
}

/**
 * Validate annual rental fee
 * @param {*} value - Annual rental fee to validate
 * @returns {ValidationResult}
 */
function validateAnnualRentalFee(value) {
  if (value === '' || isNaN(value)) {
    return { isValid: false, error: 'Annual rental fee is required' };
  }

  const fee = Number(value);
  if (fee < FINANCIAL_VALIDATION.ANNUAL_RENTAL_FEE.MIN) {
    return { isValid: false, error: 'Annual rental fee cannot be negative' };
  }

  return { isValid: true, error: null };
}

/**
 * Validate surface area
 * @param {*} value - Surface area to validate
 * @returns {ValidationResult}
 */
function validateSurfaceArea(value) {
  if (value == null || value === '' || isNaN(value)) {
    return { isValid: false, error: 'Surface area is required' };
  }

  const surface = parseFloat(value);
  if (!Number.isInteger(surface)) {
    return { isValid: false, error: 'Surface area must be a whole number' };
  }

  if (surface < PROPERTY_VALIDATION.SURFACE_M2.MIN || surface > PROPERTY_VALIDATION.SURFACE_M2.MAX) {
    return { 
      isValid: false, 
      error: `Surface area must be between ${PROPERTY_VALIDATION.SURFACE_M2.MIN} and ${PROPERTY_VALIDATION.SURFACE_M2.MAX} m²` 
    };
  }

  return { isValid: true, error: null };
}

/**
 * Validate number of bedrooms
 * @param {*} value - Number of bedrooms to validate
 * @returns {ValidationResult}
 */
function validateBedrooms(value) {
  if (value == null || value === '' || isNaN(value)) {
    return { isValid: false, error: 'Number of bedrooms is required' };
  }

  const bedrooms = parseInt(value);
  if (!Number.isInteger(bedrooms)) {
    return { isValid: false, error: 'Bedrooms must be a whole number' };
  }

  if (bedrooms < PROPERTY_VALIDATION.BEDROOMS.MIN || bedrooms > PROPERTY_VALIDATION.BEDROOMS.MAX) {
    return { 
      isValid: false, 
      error: `Bedrooms must be between ${PROPERTY_VALIDATION.BEDROOMS.MIN} and ${PROPERTY_VALIDATION.BEDROOMS.MAX}` 
    };
  }

  return { isValid: true, error: null };
}

/**
 * Validate location score
 * @param {*} value - Location score to validate
 * @returns {ValidationResult}
 */
function validateLocationScore(value) {
  if (value == null || value === '' || isNaN(value)) {
    return { isValid: false, error: 'Location score is required' };
  }

  const score = parseFloat(value);
  if (score < PROPERTY_VALIDATION.LOCATION_SCORE.MIN || score > PROPERTY_VALIDATION.LOCATION_SCORE.MAX) {
    return { 
      isValid: false, 
      error: `Location score must be between ${PROPERTY_VALIDATION.LOCATION_SCORE.MIN} and ${PROPERTY_VALIDATION.LOCATION_SCORE.MAX}` 
    };
  }

  return { isValid: true, error: null };
}

/**
 * Validate all simulation inputs at once
 * @param {Object} data - Simulation data
 * @returns {ValidationResult}
 */
function validateSimulationInputs(data) {
  const { email, purchasePrice, monthlyRent, annualRentalFee } = data;

  const emailValidation = validateEmail(email);
  if (!emailValidation.isValid) {
    return emailValidation;
  }

  const priceValidation = validatePurchasePrice(purchasePrice);
  if (!priceValidation.isValid) {
    return priceValidation;
  }

  const rentValidation = validateMonthlyRent(monthlyRent);
  if (!rentValidation.isValid) {
    return rentValidation;
  }

  const feeValidation = validateAnnualRentalFee(annualRentalFee);
  if (!feeValidation.isValid) {
    return feeValidation;
  }

  return { isValid: true, error: null };
}

/**
 * Validate all pricing recommendation inputs at once
 * @param {Object} data - Pricing recommendation data
 * @returns {ValidationResult}
 */
function validatePricingInputs(data) {
  const { surface_m2, bedrooms, location_score } = data;

  const surfaceValidation = validateSurfaceArea(surface_m2);
  if (!surfaceValidation.isValid) {
    return surfaceValidation;
  }

  const bedroomsValidation = validateBedrooms(bedrooms);
  if (!bedroomsValidation.isValid) {
    return bedroomsValidation;
  }

  const scoreValidation = validateLocationScore(location_score);
  if (!scoreValidation.isValid) {
    return scoreValidation;
  }

  return { isValid: true, error: null };
}

module.exports = {
  validateEmail,
  validatePurchasePrice,
  validateMonthlyRent,
  validateAnnualRentalFee,
  validateSurfaceArea,
  validateBedrooms,
  validateLocationScore,
  validateSimulationInputs,
  validatePricingInputs,
};
