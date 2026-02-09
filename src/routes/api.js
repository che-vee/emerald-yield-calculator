const express = require("express");
const router = express.Router();
const simulationService = require("../services/simulationService");
const predictionService = require("../services/predictionService");
const {
  PROPERTY_VALIDATION,
  CALCULATION,
  PRECISION,
} = require("../config/constants");

/**
 * POST /api/simulations
 * Create a new rental yield simulation
 */
router.post("/simulations", async (req, res, next) => {
  try {
    const {
      email,
      purchasePrice,
      monthlyRent,
      annualRentalFee,
      recommendedRent,
    } = req.body;

    const simulation = await simulationService.createSimulation({
      email,
      purchasePrice,
      monthlyRent,
      annualRentalFee,
      recommendedRent,
    });

    res.status(201).json(simulation.toJSON());
  } catch (error) {
    next(error);
  }
});

/**
 * GET /api/simulations
 * Fetch all simulations (sorted by creation date, newest first)
 */
router.get("/simulations", async (req, res, next) => {
  try {
    const simulations = await simulationService.getAllSimulations({
      sort: "-createdAt",
    });

    res.status(200).json(simulations);
  } catch (error) {
    next(error);
  }
});

/**
 * POST /api/pricing-recommendation
 * Get ML-based pricing recommendation for short-term rental
 */
router.post("/pricing-recommendation", async (req, res, next) => {
  try {
    const { surface_m2, bedrooms, location_score } = req.body;

    if (!surface_m2 || surface_m2 === "") {
      throw new Error("surface_m2 is required");
    }
    if (!bedrooms || bedrooms === "") {
      throw new Error("bedrooms is required");
    }
    if (!location_score || location_score === "") {
      throw new Error("location_score is required");
    }

    const surfaceM2 = parseFloat(surface_m2);
    const bedroomsInt = parseInt(bedrooms);
    const locationScore = parseFloat(location_score);

    if (
      isNaN(surfaceM2) ||
      surfaceM2 < PROPERTY_VALIDATION.SURFACE_M2.MIN ||
      surfaceM2 > PROPERTY_VALIDATION.SURFACE_M2.MAX ||
      !Number.isInteger(surfaceM2)
    ) {
      throw new Error(
        `surface_m2 must be an integer between ${PROPERTY_VALIDATION.SURFACE_M2.MIN} and ${PROPERTY_VALIDATION.SURFACE_M2.MAX}`,
      );
    }

    if (
      isNaN(bedroomsInt) ||
      bedroomsInt < PROPERTY_VALIDATION.BEDROOMS.MIN ||
      bedroomsInt > PROPERTY_VALIDATION.BEDROOMS.MAX ||
      !Number.isInteger(bedroomsInt)
    ) {
      throw new Error(
        `bedrooms must be an integer between ${PROPERTY_VALIDATION.BEDROOMS.MIN} and ${PROPERTY_VALIDATION.BEDROOMS.MAX}`,
      );
    }

    if (
      isNaN(locationScore) ||
      locationScore < PROPERTY_VALIDATION.LOCATION_SCORE.MIN ||
      locationScore > PROPERTY_VALIDATION.LOCATION_SCORE.MAX
    ) {
      throw new Error(
        `location_score must be a number between ${PROPERTY_VALIDATION.LOCATION_SCORE.MIN} and ${PROPERTY_VALIDATION.LOCATION_SCORE.MAX}`,
      );
    }

    const analysis = predictionService.analyzeRental(
      surfaceM2,
      bedroomsInt,
      locationScore,
    );

    if (!analysis.success) {
      throw new Error(analysis.error);
    }

    const bookedNightsPerMonth =
      Math.round(
        analysis.predictions.occupancyRate *
          CALCULATION.DAYS_PER_MONTH *
          PRECISION.PERCENTAGE_ONE_DECIMAL,
      ) / PRECISION.PERCENTAGE_ONE_DECIMAL;
    const response = {
      recommendedMonthlyRent: analysis.revenue.monthly,
      recommendedDailyRate: analysis.predictions.dailyRate,
      potentialAdditionalIncome: 0,
      stats: [
        {
          label: "Expected Occupancy",
          value: analysis.predictions.occupancyPercentage,
          max: 100,
          unit: "%",
        },
        {
          label: "Location Score",
          value: locationScore,
          max: 10,
          unit: "/10",
        },
        {
          label: "Booked Nights/Month",
          value: bookedNightsPerMonth,
          max: 30,
          unit: " nights",
        },
      ],
      sampleSize: `Based on ${analysis.modelMetadata.occupancyModel.sampleSize} properties`,
    };

    res.status(200).json(response);
  } catch (error) {
    next(error);
  }
});

module.exports = router;
