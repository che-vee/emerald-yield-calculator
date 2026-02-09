const Simulation = require("../models/Simulation");
const { calculateYield } = require("../utils/calculations");
const { validateSimulationInputs } = require("../utils/validation");

/**
 * Validate simulation inputs (DEPRECATED - use shared validation module)
 *
 * @deprecated Use validateSimulationInputs from utils/validation instead
 * @param {number} purchasePrice - Property purchase price (must be >= 1)
 * @param {number} monthlyRent - Monthly rental income (must be >= 1)
 * @param {number} annualRentalFee - Annual rental management fee (must be >= 0)
 * @param {string} email - User email address (must be valid format)
 * @throws {Error} Descriptive error message if validation fails
 */
function validateInputs(purchasePrice, monthlyRent, annualRentalFee, email) {
  // Using shared validation for consistency
  const validation = validateSimulationInputs({
    email,
    purchasePrice,
    monthlyRent,
    annualRentalFee,
  });

  if (!validation.isValid) {
    throw new Error(validation.error);
  }

  return true;
}

/**
 * Create and save a new simulation
 *
 * @param {Object} data - Simulation input data
 * @param {string} data.email - User email address
 * @param {number} data.purchasePrice - Property purchase price
 * @param {number} data.monthlyRent - Monthly rental income
 * @param {number} data.annualRentalFee - Annual rental management fee
 * @param {number} [data.recommendedRent] - ML-predicted recommended monthly rent (optional)
 * @returns {Promise<Object>} Saved simulation document
 * @throws {Error} Validation or database error
 */
async function createSimulation(data) {
  const {
    email,
    purchasePrice,
    monthlyRent,
    annualRentalFee,
    recommendedRent,
  } = data;

  validateInputs(purchasePrice, monthlyRent, annualRentalFee, email);
  const results = calculateYield(purchasePrice, monthlyRent, annualRentalFee);

  const simulationData = {
    email: email.trim().toLowerCase(),
    purchasePrice: Number(purchasePrice),
    monthlyRent: Number(monthlyRent),
    annualRentalFee: Number(annualRentalFee),
    results,
  };

  if (
    recommendedRent != null &&
    !isNaN(recommendedRent) &&
    recommendedRent >= 0
  ) {
    simulationData.recommendedRent = Number(recommendedRent);
  }

  const simulation = new Simulation(simulationData);
  await simulation.save();

  return simulation;
}

/**
 * Get all simulations
 *
 * @param {Object} options - Query options
 * @param {string} options.sort - Sort field and order (default: '-createdAt')
 * @returns {Promise<Array>} Array of all simulation documents
 */
async function getAllSimulations(options = {}) {
  const { sort = "-createdAt" } = options;

  const simulations = await Simulation.find().sort(sort).lean();

  return simulations;
}

module.exports = {
  createSimulation,
  getAllSimulations,
  validateInputs,
};
