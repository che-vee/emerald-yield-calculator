// Calculation Constants
const CALCULATION = {
  DAYS_PER_MONTH: 30,
  MONTHS_PER_YEAR: 12,
  YEARS_TO_CALCULATE: 3,
};

// Validation Ranges - Property Features
const PROPERTY_VALIDATION = {
  SURFACE_M2: {
    MIN: 10,
    MAX: 1000,
  },
  BEDROOMS: {
    MIN: 1,
    MAX: 10,
  },
  LOCATION_SCORE: {
    MIN: 1,
    MAX: 10,
  },
};

// Validation Ranges - Financial Values
const FINANCIAL_VALIDATION = {
  PURCHASE_PRICE: {
    MIN: 1,
  },
  MONTHLY_RENT: {
    MIN: 1,
  },
  ANNUAL_RENTAL_FEE: {
    MIN: 0,
  },
};

// ML Model Validation Ranges
const ML_MODEL_VALIDATION = {
  SURFACE_M2: {
    MIN: 1,
    MAX: 500,
  },
  BEDROOMS: {
    MIN: 0,
    MAX: 10,
  },
  LOCATION_SCORE: {
    MIN: 0,
    MAX: 10,
  },
};

// Percentage Multipliers
const PERCENTAGE = {
  TO_DECIMAL: 0.01,
  TO_PERCENT: 100,
};

// Rounding Precision
const PRECISION = {
  CURRENCY: 100, // Round to 2 decimal places: Math.round(value * 100) / 100
  PERCENTAGE_ONE_DECIMAL: 10, // Round to 1 decimal: Math.round(value * 10) / 10
  PERCENTAGE_TWO_DECIMALS: 100,
  OCCUPANCY_RATE: 1000, // Round to 1 decimal in percentage form
};

module.exports = {
  CALCULATION,
  PROPERTY_VALIDATION,
  FINANCIAL_VALIDATION,
  ML_MODEL_VALIDATION,
  PERCENTAGE,
  PRECISION,
};
