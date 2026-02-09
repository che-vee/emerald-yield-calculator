const COMMISSION_RATES = {
  YEAR_1: 0.30,
  YEAR_2: 0.25,
  YEAR_3: 0.20
};

/**
 * Calculate rental yield for three years
 * Formula: monthlyNet = monthlyRent - (annualRentalFee / 12) - commission
 * 
 * @param {number} purchasePrice - Property purchase price
 * @param {number} monthlyRent - Monthly rental income
 * @param {number} annualRentalFee - Annual rental management fee
 * @returns {Object} Calculation results for 3 years
 */
function calculateYield(purchasePrice, monthlyRent, annualRentalFee) {
  if (purchasePrice == null || monthlyRent == null || annualRentalFee == null) {
    throw new Error('All parameters are required for calculation');
  }

  if (isNaN(purchasePrice) || isNaN(monthlyRent) || isNaN(annualRentalFee)) {
    throw new Error('All parameters must be valid numbers');
  }

  purchasePrice = Number(purchasePrice);
  monthlyRent = Number(monthlyRent);
  annualRentalFee = Number(annualRentalFee);

  const calculateYear = (commissionRate) => {
    const commission = monthlyRent * commissionRate;
    const monthlyNet = monthlyRent - (annualRentalFee / 12) - commission;
    const annual = monthlyNet * 12;
    const yieldPercent = (annual / purchasePrice) * 100;
    
    return {
      monthlyNet: parseFloat(monthlyNet.toFixed(2)),
      annual: parseFloat(annual.toFixed(2)),
      yield: parseFloat(yieldPercent.toFixed(2))
    };
  };

  return {
    year1: calculateYear(COMMISSION_RATES.YEAR_1),
    year2: calculateYear(COMMISSION_RATES.YEAR_2),
    year3: calculateYear(COMMISSION_RATES.YEAR_3)
  };
}

module.exports = {
  calculateYield,
  COMMISSION_RATES
};
