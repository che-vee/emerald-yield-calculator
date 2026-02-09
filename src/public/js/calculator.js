document.addEventListener("DOMContentLoaded", function () {
  const form = document.getElementById("yieldCalculatorForm");
  const resultsDiv = document.getElementById("results");
  const submitBtn = form.querySelector('button[type="submit"]');

  const purchasePriceInput = document.getElementById("purchasePrice");
  const monthlyRentInput = document.getElementById("monthlyRent");
  const annualFeeInput = document.getElementById("annualFee");
  const emailInput = document.getElementById("email");
  const surfaceAreaInput = document.getElementById("surfaceArea");
  const bedroomsInput = document.getElementById("bedrooms");
  const locationScoreInput = document.getElementById("locationScore");

  const resultElements = {
    totalReturn: document.getElementById("totalReturn"),
    avgYield: document.getElementById("avgYield"),
    year1Income: document.getElementById("year1Income"),
    year1Annual: document.getElementById("year1Annual"),
    year1Yield: document.getElementById("year1Yield"),
    year2Income: document.getElementById("year2Income"),
    year2Annual: document.getElementById("year2Annual"),
    year2Yield: document.getElementById("year2Yield"),
    year3Income: document.getElementById("year3Income"),
    year3Annual: document.getElementById("year3Annual"),
    year3Yield: document.getElementById("year3Yield"),
    userRent: document.getElementById("userRent"),
    recommendedRent: document.getElementById("recommendedRent"),
    additionalIncome: document.getElementById("additionalIncome"),
    additionalIncomeLabel: document.getElementById("additionalIncomeLabel"),
    staticYear1: document.getElementById("staticYear1"),
    staticYear1Yield: document.getElementById("staticYear1Yield"),
    optimizedYear1: document.getElementById("optimizedYear1"),
    optimizedYear1Yield: document.getElementById("optimizedYear1Yield"),
    diffYear1: document.getElementById("diffYear1"),
    diffYear1Yield: document.getElementById("diffYear1Yield"),
    staticYear2: document.getElementById("staticYear2"),
    staticYear2Yield: document.getElementById("staticYear2Yield"),
    optimizedYear2: document.getElementById("optimizedYear2"),
    optimizedYear2Yield: document.getElementById("optimizedYear2Yield"),
    diffYear2: document.getElementById("diffYear2"),
    diffYear2Yield: document.getElementById("diffYear2Yield"),
    staticYear3: document.getElementById("staticYear3"),
    staticYear3Yield: document.getElementById("staticYear3Yield"),
    optimizedYear3: document.getElementById("optimizedYear3"),
    optimizedYear3Yield: document.getElementById("optimizedYear3Yield"),
    diffYear3: document.getElementById("diffYear3"),
    diffYear3Yield: document.getElementById("diffYear3Yield"),
    staticTotal: document.getElementById("staticTotal"),
    staticYield: document.getElementById("staticYield"),
    optimizedTotal: document.getElementById("optimizedTotal"),
    optimizedYield: document.getElementById("optimizedYield"),
    diffTotal: document.getElementById("diffTotal"),
    diffYield: document.getElementById("diffYield"),
    summaryEmail: document.getElementById("summaryEmail"),
    summaryPurchasePrice: document.getElementById("summaryPurchasePrice"),
    summaryMonthlyRent: document.getElementById("summaryMonthlyRent"),
    summaryAnnualFee: document.getElementById("summaryAnnualFee"),
    summarySurfaceArea: document.getElementById("summarySurfaceArea"),
    summaryBedrooms: document.getElementById("summaryBedrooms"),
  };

  const potentialIncreaseDiv = document.querySelector(".potential-increase");
  const metricItems = document.querySelectorAll(".market-metrics .metric-item");
  const dataSource = document.querySelector(".market-data-source");

  const tooltipTriggerList = [].slice.call(
    document.querySelectorAll('[data-bs-toggle="tooltip"]'),
  );
  tooltipTriggerList.map(function (tooltipTriggerEl) {
    return new bootstrap.Tooltip(tooltipTriggerEl);
  });

  form.addEventListener("submit", function (e) {
    e.preventDefault();

    const purchasePrice = parseFloat(purchasePriceInput.value);
    const monthlyRent = parseFloat(monthlyRentInput.value);
    const annualFee = parseFloat(annualFeeInput.value);
    const email = emailInput.value;
    const surfaceArea = parseFloat(surfaceAreaInput.value);
    const bedrooms = parseFloat(bedroomsInput.value);
    const locationScore = parseFloat(locationScoreInput.value);

    if (
      !validateInputs(
        purchasePrice,
        monthlyRent,
        annualFee,
        email,
        surfaceArea,
        bedrooms,
        locationScore,
      )
    ) {
      return;
    }

    calculateYield(
      purchasePrice,
      monthlyRent,
      annualFee,
      email,
      surfaceArea,
      bedrooms,
      locationScore,
    );
  });

  /**
   * Validate all form inputs and show error states
   * @param {number} purchasePrice - Property purchase price
   * @param {number} monthlyRent - Monthly rental income
   * @param {number} annualFee - Annual rental fee
   * @param {string} email - User email address
   * @param {number} surfaceArea - Property surface area in m²
   * @param {number} bedrooms - Number of bedrooms
   * @param {number} locationScore - Location score (1-10)
   * @returns {boolean} True if all inputs are valid
   */
  function validateInputs(
    purchasePrice,
    monthlyRent,
    annualFee,
    email,
    surfaceArea,
    bedrooms,
    locationScore,
  ) {
    let isValid = true;

    const validateField = (input, condition) => {
      if (condition) {
        input.classList.add("is-invalid");
        isValid = false;
      } else {
        input.classList.remove("is-invalid");
      }
    };

    validateField(
      purchasePriceInput,
      !purchasePrice ||
        purchasePrice === "" ||
        isNaN(purchasePrice) ||
        purchasePrice < 1,
    );
    validateField(
      monthlyRentInput,
      !monthlyRent ||
        monthlyRent === "" ||
        isNaN(monthlyRent) ||
        monthlyRent < 1,
    );
    validateField(
      annualFeeInput,
      annualFee === "" || isNaN(annualFee) || annualFee < 0,
    );

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    validateField(emailInput, !email || !emailRegex.test(email));
    validateField(
      surfaceAreaInput,
      !surfaceArea ||
        isNaN(surfaceArea) ||
        surfaceArea < 10 ||
        surfaceArea > 1000 ||
        !Number.isInteger(surfaceArea),
    );

    const isBedroomsInvalid =
      isNaN(bedrooms) ||
      bedrooms < 1 ||
      bedrooms > 10 ||
      !Number.isInteger(bedrooms);
    validateField(bedroomsInput, isBedroomsInvalid);

    const bedroomsFeedback =
      bedroomsInput.parentElement.querySelector(".invalid-feedback");
    if (isBedroomsInvalid && bedroomsFeedback) {
      if (isNaN(bedrooms) || bedrooms < 1 || bedrooms > 10) {
        bedroomsFeedback.textContent =
          "Please enter a whole number between 1 and 10";
      } else {
        bedroomsFeedback.textContent =
          "Please enter a whole number (no decimals)";
      }
    }
    validateField(
      locationScoreInput,
      !locationScore ||
        isNaN(locationScore) ||
        locationScore < 1 ||
        locationScore > 10,
    );

    return isValid;
  }

  const inputs = form.querySelectorAll("input");
  inputs.forEach((input) => {
    input.addEventListener("input", function () {
      if (this.classList.contains("is-invalid")) {
        this.classList.remove("is-invalid");
      }
    });
  });

  async function calculateYield(
    purchasePrice,
    monthlyRent,
    annualFee,
    email,
    surfaceArea,
    bedrooms,
    locationScore,
  ) {
    try {
      showLoadingState();

      let pricingRecommendation = null;
      let recommendedRent = null;

      try {
        const pricingResponse = await fetch("/api/pricing-recommendation", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            surface_m2: surfaceArea,
            bedrooms: bedrooms,
            location_score: locationScore,
          }),
        });

        if (pricingResponse.ok) {
          pricingRecommendation = await pricingResponse.json();
          recommendedRent = pricingRecommendation.recommendedMonthlyRent;
        }
      } catch (predictionError) {
        // Continue without pricing recommendation if API fails
      }

      const requestBody = {
        email: email,
        purchasePrice: purchasePrice,
        monthlyRent: monthlyRent,
        annualRentalFee: annualFee,
      };

      if (recommendedRent != null && !isNaN(recommendedRent)) {
        requestBody.recommendedRent = Number(recommendedRent);
      }

      const response = await fetch("/api/simulations", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(requestBody),
      });

      hideLoadingState();

      if (!response.ok) {
        const error = await response.json();
        console.error("Failed to calculate:", error);
        throw new Error(error.message || "Failed to calculate yield");
      }

      const savedSimulation = await response.json();

      form.reset();

      displayResults(
        {
          year1Income: savedSimulation.results.year1.monthlyNet,
          year1Annual: savedSimulation.results.year1.annual,
          year1Yield: savedSimulation.results.year1.yield,
          year2Income: savedSimulation.results.year2.monthlyNet,
          year2Annual: savedSimulation.results.year2.annual,
          year2Yield: savedSimulation.results.year2.yield,
          year3Income: savedSimulation.results.year3.monthlyNet,
          year3Annual: savedSimulation.results.year3.annual,
          year3Yield: savedSimulation.results.year3.yield,
        },
        pricingRecommendation,
        monthlyRent,
        purchasePrice,
        {
          email,
          annualFee,
          surfaceArea,
          bedrooms,
          locationScore,
        },
      );
    } catch (error) {
      console.error("Error calculating yield:", error);
      hideLoadingState();
      showError("Unable to calculate yield. Please try again.");
    }
  }

  function showLoadingState() {
    if (submitBtn) {
      submitBtn.disabled = true;
      submitBtn.innerHTML =
        '<span class="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>Calculating...';
    }
  }

  function hideLoadingState() {
    if (submitBtn) {
      submitBtn.disabled = false;
      submitBtn.innerHTML = "Calculate";
    }
  }

  function displayResults(
    data,
    pricingRecommendation,
    userMonthlyRent,
    purchasePrice,
    formData = null,
  ) {
    const totalReturn = data.year1Annual + data.year2Annual + data.year3Annual;
    const avgYield = (data.year1Yield + data.year2Yield + data.year3Yield) / 3;

    if (formData) {
      resultElements.summaryEmail.textContent = formData.email || "-";
      resultElements.summaryPurchasePrice.textContent = formatCurrency(purchasePrice);
      resultElements.summaryMonthlyRent.textContent = formatCurrency(userMonthlyRent);
      resultElements.summaryAnnualFee.textContent = formatCurrency(formData.annualFee || 0);
      resultElements.summarySurfaceArea.textContent = formData.surfaceArea ? `${formData.surfaceArea} m²` : "-";
      resultElements.summaryBedrooms.textContent = formData.bedrooms || "-";
    }

    resultElements.totalReturn.textContent = formatCurrency(totalReturn);
    resultElements.avgYield.textContent = avgYield.toFixed(1) + "%";

    resultElements.year1Income.textContent = formatCurrency(data.year1Income);
    resultElements.year1Annual.textContent = formatCurrency(data.year1Annual);
    resultElements.year1Yield.textContent = data.year1Yield.toFixed(1) + "%";
    resultElements.year2Income.textContent = formatCurrency(data.year2Income);
    resultElements.year2Annual.textContent = formatCurrency(data.year2Annual);
    resultElements.year2Yield.textContent = data.year2Yield.toFixed(1) + "%";
    resultElements.year3Income.textContent = formatCurrency(data.year3Income);
    resultElements.year3Annual.textContent = formatCurrency(data.year3Annual);
    resultElements.year3Yield.textContent = data.year3Yield.toFixed(1) + "%";

    const recommendedRent = pricingRecommendation.recommendedMonthlyRent;
    const additionalIncome = recommendedRent - userMonthlyRent;

    resultElements.userRent.textContent = formatCurrency(userMonthlyRent);
    resultElements.recommendedRent.textContent =
      formatCurrency(recommendedRent);

    if (additionalIncome < 0) {
      resultElements.additionalIncomeLabel.textContent =
        "Recommended reduction";
      resultElements.additionalIncome.textContent =
        formatCurrency(Math.abs(additionalIncome)) + "/month";
      potentialIncreaseDiv.classList.add("negative");
    } else {
      resultElements.additionalIncomeLabel.textContent =
        "Potential additional income";
      resultElements.additionalIncome.textContent =
        formatCurrency(additionalIncome) + "/month";
      potentialIncreaseDiv.classList.remove("negative");
    }

    const stats = pricingRecommendation.stats;
    const occupancyStat = stats.find((s) => s.label === "Expected Occupancy");
    const locationStat = stats.find((s) => s.label === "Location Score");
    const bookedNightsStat = stats.find(
      (s) => s.label === "Booked Nights/Month",
    );

    if (metricItems.length >= 3) {
      metricItems[0].querySelector(".metric-label").textContent =
        "Expected Occupancy";
      metricItems[0].querySelector(".metric-bar").style.width =
        occupancyStat.value + "%";
      metricItems[0].querySelector(".metric-value").textContent =
        occupancyStat.value.toFixed(1) + "%";

      metricItems[1].querySelector(".metric-bar").style.width =
        (locationStat.value / locationStat.max) * 100 + "%";
      metricItems[1].querySelector(".metric-value").textContent =
        locationStat.value.toFixed(1) + "/10";

      metricItems[2].querySelector(".metric-label").textContent =
        "Booked Nights/Month";
      metricItems[2].querySelector(".metric-bar").style.width =
        (bookedNightsStat.value / bookedNightsStat.max) * 100 + "%";
      metricItems[2].querySelector(".metric-value").textContent =
        bookedNightsStat.value.toFixed(1) + " nights";
    }

    if (dataSource) {
      dataSource.textContent = pricingRecommendation.sampleSize;
    }

    const rentMultiplier = recommendedRent / userMonthlyRent;
    const optimizedYear1Annual = data.year1Annual * rentMultiplier;
    const optimizedYear1Yield = (optimizedYear1Annual / purchasePrice) * 100;
    const optimizedYear2Annual = data.year2Annual * rentMultiplier;
    const optimizedYear2Yield = (optimizedYear2Annual / purchasePrice) * 100;
    const optimizedYear3Annual = data.year3Annual * rentMultiplier;
    const optimizedYear3Yield = (optimizedYear3Annual / purchasePrice) * 100;
    const optimizedTotal = totalReturn * rentMultiplier;
    const optimizedYield =
      (optimizedYear1Yield + optimizedYear2Yield + optimizedYear3Yield) / 3;

    const diffYear1 = optimizedYear1Annual - data.year1Annual;
    const diffYear1Yield = optimizedYear1Yield - data.year1Yield;
    const diffYear2 = optimizedYear2Annual - data.year2Annual;
    const diffYear2Yield = optimizedYear2Yield - data.year2Yield;
    const diffYear3 = optimizedYear3Annual - data.year3Annual;
    const diffYear3Yield = optimizedYear3Yield - data.year3Yield;
    const diffTotal = optimizedTotal - totalReturn;
    const diffYield = optimizedYield - avgYield;

    function formatDiff(value, isPercentage = false) {
      const formatted = isPercentage
        ? Math.abs(value).toFixed(1) + "%"
        : formatCurrency(Math.abs(value));
      return value >= 0 ? "+" + formatted : "-" + formatted;
    }

    resultElements.staticYear1.textContent = formatCurrency(data.year1Annual);
    resultElements.staticYear1Yield.textContent =
      data.year1Yield.toFixed(1) + "% yield";
    resultElements.optimizedYear1.textContent =
      formatCurrency(optimizedYear1Annual);
    resultElements.optimizedYear1Yield.textContent =
      optimizedYear1Yield.toFixed(1) + "% yield";
    resultElements.diffYear1.textContent = formatDiff(diffYear1);
    resultElements.diffYear1.parentElement.parentElement.className =
      "comparison-col difference " + (diffYear1 >= 0 ? "positive" : "negative");
    resultElements.diffYear1Yield.textContent = formatDiff(
      diffYear1Yield,
      true,
    );

    resultElements.staticYear2.textContent = formatCurrency(data.year2Annual);
    resultElements.staticYear2Yield.textContent =
      data.year2Yield.toFixed(1) + "% yield";
    resultElements.optimizedYear2.textContent =
      formatCurrency(optimizedYear2Annual);
    resultElements.optimizedYear2Yield.textContent =
      optimizedYear2Yield.toFixed(1) + "% yield";
    resultElements.diffYear2.textContent = formatDiff(diffYear2);
    resultElements.diffYear2.parentElement.parentElement.className =
      "comparison-col difference " + (diffYear2 >= 0 ? "positive" : "negative");
    resultElements.diffYear2Yield.textContent = formatDiff(
      diffYear2Yield,
      true,
    );

    resultElements.staticYear3.textContent = formatCurrency(data.year3Annual);
    resultElements.staticYear3Yield.textContent =
      data.year3Yield.toFixed(1) + "% yield";
    resultElements.optimizedYear3.textContent =
      formatCurrency(optimizedYear3Annual);
    resultElements.optimizedYear3Yield.textContent =
      optimizedYear3Yield.toFixed(1) + "% yield";
    resultElements.diffYear3.textContent = formatDiff(diffYear3);
    resultElements.diffYear3.parentElement.parentElement.className =
      "comparison-col difference " + (diffYear3 >= 0 ? "positive" : "negative");
    resultElements.diffYear3Yield.textContent = formatDiff(
      diffYear3Yield,
      true,
    );

    resultElements.staticTotal.textContent = formatCurrency(totalReturn);
    resultElements.staticYield.textContent =
      avgYield.toFixed(1) + "% avg yield";
    resultElements.optimizedTotal.textContent = formatCurrency(optimizedTotal);
    resultElements.optimizedYield.textContent =
      optimizedYield.toFixed(1) + "% avg yield";
    resultElements.diffTotal.textContent = formatDiff(diffTotal);
    resultElements.diffTotal.parentElement.parentElement.className =
      "comparison-col difference " + (diffTotal >= 0 ? "positive" : "negative");
    resultElements.diffYield.textContent = formatDiff(diffYield, true);

    resultsDiv.classList.add("results-visible");

    setTimeout(() => {
      resultsDiv.classList.add("results-fade-in");
    }, 10);

    setTimeout(() => {
      resultsDiv.scrollIntoView({ behavior: "smooth", block: "nearest" });
    }, 100);
  }

  function showError(message) {
    const existingAlert = document.querySelector(".alert-danger");
    if (existingAlert) {
      existingAlert.remove();
    }

    const alertDiv = document.createElement("div");
    alertDiv.className = "alert alert-danger alert-dismissible fade show";
    alertDiv.setAttribute("role", "alert");

    const strongEl = document.createElement("strong");
    strongEl.textContent = "Validation Error: ";

    const messageText = document.createTextNode(message);

    const closeBtn = document.createElement("button");
    closeBtn.type = "button";
    closeBtn.className = "btn-close";
    closeBtn.setAttribute("data-bs-dismiss", "alert");
    closeBtn.setAttribute("aria-label", "Close");

    alertDiv.appendChild(strongEl);
    alertDiv.appendChild(messageText);
    alertDiv.appendChild(closeBtn);

    form.parentNode.insertBefore(alertDiv, form);

    setTimeout(() => {
      if (alertDiv && alertDiv.parentNode) {
        alertDiv.classList.remove("show");
        setTimeout(() => {
          if (alertDiv && alertDiv.parentNode) {
            alertDiv.remove();
          }
        }, 150);
      }
    }, 5000);
  }
});
