const fs = require("fs");
const path = require("path");
const {
  ML_MODEL_VALIDATION,
  CALCULATION,
  PRECISION,
} = require("../config/constants");

// Load trained models
let dailyRateModel = null;
let occupancyModel = null;

/**
 * Load ML models from JSON files
 */
function loadModels() {
  try {
    const dailyRateModelPath = path.join(
      __dirname,
      "../../ml/models/daily-rate-model.json",
    );
    const occupancyModelPath = path.join(
      __dirname,
      "../../ml/models/occupancy-model.json",
    );

    dailyRateModel = JSON.parse(fs.readFileSync(dailyRateModelPath, "utf-8"));
    occupancyModel = JSON.parse(fs.readFileSync(occupancyModelPath, "utf-8"));

    console.log("✅ ML models loaded successfully");
    console.log(
      `   - Daily Rate Model: R² = ${dailyRateModel.metadata.r2Score}`,
    );

    // Handle both old ML model format and new statistics format
    if (occupancyModel.type === "OccupancyStatistics") {
      console.log(
        `   - Occupancy Baseline: ${(occupancyModel.statistics.overallAverageOccupancy * 100).toFixed(1)}% average (${occupancyModel.statistics.sampleSize} properties)`,
      );
    } else {
      console.log(
        `   - Occupancy Model: R² = ${occupancyModel.metadata.r2Score}`,
      );
    }
  } catch (error) {
    console.error("❌ Error loading ML models:", error.message);
    throw new Error("Failed to load ML models");
  }
}

// Load models on service initialization
loadModels();

/**
 * Helper function to make predictions using linear regression
 * prediction = intercept + coefficient[0] × feature[0] + coefficient[1] × feature[1] + ...
 *
 * @param {Array} weights - Model weights [[intercept], [coef1], [coef2], ...]
 * @param {Array} features - Input features [feature1, feature2, ...]
 * @returns {number} - Predicted value
 */
function predictLinearRegression(weights, features) {
  // Flatten weights from [[val1], [val2], ...] to [val1, val2, ...]
  const flatWeights = weights.map((w) => w[0]);

  // First weight is intercept
  let prediction = flatWeights[0];

  // Add each feature × coefficient
  for (let i = 0; i < features.length; i++) {
    prediction += flatWeights[i + 1] * features[i];
  }

  return prediction;
}

/**
 * Validate input features
 *
 * @param {number} surface_m2 - Surface area in square meters
 * @param {number} bedrooms - Number of bedrooms
 * @param {number} location_score - Location score (1-10)
 * @throws {Error} - If validation fails
 */
function validateInputs(surface_m2, bedrooms, location_score) {
  if (
    typeof surface_m2 !== "number" ||
    surface_m2 <= 0 ||
    surface_m2 > ML_MODEL_VALIDATION.SURFACE_M2.MAX
  ) {
    throw new Error(
      `Surface area must be a positive number between 1 and ${ML_MODEL_VALIDATION.SURFACE_M2.MAX} m²`,
    );
  }

  if (
    !Number.isInteger(bedrooms) ||
    bedrooms < ML_MODEL_VALIDATION.BEDROOMS.MIN ||
    bedrooms > ML_MODEL_VALIDATION.BEDROOMS.MAX
  ) {
    throw new Error(
      `Bedrooms must be an integer between ${ML_MODEL_VALIDATION.BEDROOMS.MIN} and ${ML_MODEL_VALIDATION.BEDROOMS.MAX}`,
    );
  }

  if (
    typeof location_score !== "number" ||
    location_score < ML_MODEL_VALIDATION.LOCATION_SCORE.MIN ||
    location_score > ML_MODEL_VALIDATION.LOCATION_SCORE.MAX
  ) {
    throw new Error(
      `Location score must be a number between ${ML_MODEL_VALIDATION.LOCATION_SCORE.MIN} and ${ML_MODEL_VALIDATION.LOCATION_SCORE.MAX}`,
    );
  }
}

/**
 * Predict daily/nightly rate for a short-term rental property
 *
 * @param {number} surface_m2 - Surface area in square meters
 * @param {number} bedrooms - Number of bedrooms
 * @param {number} location_score - Location score (1-10)
 * @returns {number} - Predicted daily rate in EUR
 */
function predictDailyRate(surface_m2, bedrooms, location_score) {
  if (!dailyRateModel) {
    throw new Error("Daily rate model not loaded");
  }

  validateInputs(surface_m2, bedrooms, location_score);

  const features = [surface_m2, bedrooms, location_score];
  const prediction = predictLinearRegression(dailyRateModel.weights, features);

  // Ensure positive rate
  return Math.max(0, prediction);
}

/**
 * Predict occupancy rate for a short-term rental property
 *
 * Note: Uses historical average occupancy by bedroom count since property
 * features have weak correlation with occupancy (R² < 10%).
 *
 * @param {number} surface_m2 - Surface area in square meters
 * @param {number} bedrooms - Number of bedrooms
 * @param {number} location_score - Location score (1-10)
 * @param {number} dailyRate - Daily rate in EUR
 * @returns {number} - Predicted occupancy rate (0-1)
 */
function predictOccupancy(surface_m2, bedrooms, location_score, dailyRate) {
  if (!occupancyModel) {
    throw new Error("Occupancy model not loaded");
  }

  validateInputs(surface_m2, bedrooms, location_score);

  if (typeof dailyRate !== "number" || dailyRate <= 0) {
    throw new Error("Daily rate must be a positive number");
  }

  const byBedrooms = occupancyModel.statistics?.byBedrooms || {};
  let occupancy = byBedrooms[bedrooms];

  if (!occupancy) {
    occupancy = occupancyModel.statistics?.overallAverageOccupancy || 0.425;
  }

  return occupancy;
}

/**
 * Analyze rental property and calculate revenue projections
 *
 * @param {number} surface_m2 - Surface area in square meters
 * @param {number} bedrooms - Number of bedrooms
 * @param {number} location_score - Location score (1-10)
 * @returns {Object} - Analysis with predictions and monthly revenue
 */
function analyzeRental(surface_m2, bedrooms, location_score) {
  try {
    validateInputs(surface_m2, bedrooms, location_score);

    const predictedDailyRate = predictDailyRate(
      surface_m2,
      bedrooms,
      location_score,
    );

    const predictedOccupancy = predictOccupancy(
      surface_m2,
      bedrooms,
      location_score,
      predictedDailyRate,
    );

    const monthlyRevenue =
      predictedDailyRate * CALCULATION.DAYS_PER_MONTH * predictedOccupancy;

    return {
      success: true,
      predictions: {
        dailyRate:
          Math.round(predictedDailyRate * PRECISION.CURRENCY) /
          PRECISION.CURRENCY,
        occupancyRate: predictedOccupancy,
        occupancyPercentage:
          Math.round(predictedOccupancy * PRECISION.OCCUPANCY_RATE) /
          PRECISION.PERCENTAGE_ONE_DECIMAL,
      },
      revenue: {
        monthly:
          Math.round(monthlyRevenue * PRECISION.CURRENCY) / PRECISION.CURRENCY,
      },
      modelMetadata: {
        occupancyModel: {
          sampleSize:
            occupancyModel.statistics?.sampleSize ||
            occupancyModel.metadata?.uniqueProperties,
        },
      },
    };
  } catch (error) {
    return {
      success: false,
      error: error.message,
    };
  }
}

module.exports = {
  analyzeRental,
  predictDailyRate,
  predictOccupancy,
};
