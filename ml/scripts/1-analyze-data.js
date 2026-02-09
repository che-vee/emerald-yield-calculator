const fs = require('fs');
const path = require('path');

// Helper function to parse CSV
function parseCSV(filePath) {
  const content = fs.readFileSync(filePath, 'utf-8');
  const lines = content.trim().split('\n');
  const headers = lines[0].split(',');
  
  const data = lines.slice(1).map(line => {
    const values = line.split(',');
    const row = {};
    headers.forEach((header, index) => {
      row[header] = values[index];
    });
    return row;
  });
  
  return { headers, data };
}

// Statistical functions
function calculateStats(values) {
  const sorted = [...values].sort((a, b) => a - b);
  const sum = values.reduce((a, b) => a + b, 0);
  const mean = sum / values.length;
  
  // Calculate median
  const mid = Math.floor(sorted.length / 2);
  const median = sorted.length % 2 === 0 
    ? (sorted[mid - 1] + sorted[mid]) / 2 
    : sorted[mid];
  
  // Calculate standard deviation
  const squaredDiffs = values.map(v => Math.pow(v - mean, 2));
  const variance = squaredDiffs.reduce((a, b) => a + b, 0) / values.length;
  const stdDev = Math.sqrt(variance);
  
  return {
    min: Math.min(...values),
    max: Math.max(...values),
    mean: mean,
    median: median,
    stdDev: stdDev
  };
}

// Calculate correlation coefficient
function calculateCorrelation(x, y) {
  const n = x.length;
  const sumX = x.reduce((a, b) => a + b, 0);
  const sumY = y.reduce((a, b) => a + b, 0);
  const sumXY = x.reduce((sum, xi, i) => sum + xi * y[i], 0);
  const sumX2 = x.reduce((sum, xi) => sum + xi * xi, 0);
  const sumY2 = y.reduce((sum, yi) => sum + yi * yi, 0);
  
  const numerator = n * sumXY - sumX * sumY;
  const denominator = Math.sqrt((n * sumX2 - sumX * sumX) * (n * sumY2 - sumY * sumY));
  
  return denominator === 0 ? 0 : numerator / denominator;
}

// Main analysis function
function analyzeData() {
  console.log('\n📊 EXPLORATORY DATA ANALYSIS');
  console.log('============================\n');
  
  // Load data
  const dataPath = path.join(__dirname, '../data/2025_booking_history.csv');
  const { data } = parseCSV(dataPath);
  
  // Convert string values to numbers where needed
  const processedData = data.map(row => ({
    date: row.date,
    property_id: row.property_id,
    surface_m2: parseFloat(row.surface_m2),
    bedrooms: parseInt(row.bedrooms),
    location_score: parseFloat(row.location_score),
    listing_price: parseFloat(row.listing_price),
    is_booked: parseInt(row.is_booked)
  }));
  
  // ===== DATASET OVERVIEW =====
  const uniqueProperties = [...new Set(processedData.map(r => r.property_id))];
  const uniqueDates = [...new Set(processedData.map(r => r.date))];
  const dates = processedData.map(r => r.date);
  const minDate = dates[0];
  const maxDate = dates[dates.length - 1];
  
  const daysPerProperty = processedData.length / uniqueProperties.length;
  
  let report = '';
  
  const overviewSection = `DATASET OVERVIEW
- Total records: ${processedData.length} (property-day combinations)
- Unique properties: ${uniqueProperties.length}
- Date range: ${minDate} to ${maxDate} (${uniqueDates.length} days)
- Days tracked per property: ${daysPerProperty.toFixed(0)}
- Structure: Time-series data (each property tracked daily)
`;
  
  console.log(overviewSection);
  report += overviewSection + '\n';
  
  // ===== FEATURE STATISTICS =====
  console.log('FEATURE STATISTICS');
  report += 'FEATURE STATISTICS\n';
  
  const numericFields = ['surface_m2', 'bedrooms', 'location_score', 'listing_price'];
  const fieldLabels = {
    surface_m2: 'Surface Area (m²)',
    bedrooms: 'Bedrooms',
    location_score: 'Location Score',
    listing_price: 'Listing Price (€)'
  };
  
  const statsResults = {};
  
  numericFields.forEach(field => {
    const values = processedData.map(r => r[field]).filter(v => !isNaN(v));
    const missing = processedData.length - values.length;
    const stats = calculateStats(values);
    
    // Detect outliers (>3 std dev from mean)
    const outliers = values.filter(v => Math.abs(v - stats.mean) > 3 * stats.stdDev);
    
    // Detect invalid values
    const invalid = processedData.filter(r => r[field] < 0 || (field !== 'bedrooms' && r[field] === 0));
    
    statsResults[field] = { stats, values, missing, outliers, invalid };
    
    const fieldOutput = `${fieldLabels[field]}: Mean: ${stats.mean.toFixed(1)}, Range: ${stats.min.toFixed(field === 'listing_price' ? 0 : 1)}-${stats.max.toFixed(field === 'listing_price' ? 0 : 1)}${outliers.length > 0 ? `, Outliers: ${outliers.length}` : ''}\n`;
    
    console.log(fieldOutput.trim());
    report += fieldOutput;
  });
  
  report += '\n';
  
  // ===== BOOKING ANALYSIS =====
  console.log('BOOKING ANALYSIS');
  report += 'BOOKING ANALYSIS\n';
  
  const totalBookings = processedData.filter(r => r.is_booked === 1).length;
  const bookingRate = (totalBookings / processedData.length * 100).toFixed(1);
  
  const bookingOverview = `Overall occupancy rate: ${bookingRate}%\n`;
  console.log(bookingOverview);
  report += bookingOverview;
  
  // Booking rate by bedroom count
  const bedroomCounts = {};
  processedData.forEach(r => {
    bedroomCounts[r.bedrooms] = (bedroomCounts[r.bedrooms] || 0) + 1;
  });
  
  const bedroomBookingRates = {};
  Object.keys(bedroomCounts).sort().forEach(bed => {
    const bedroomData = processedData.filter(r => r.bedrooms === parseInt(bed));
    const bedroomBooked = bedroomData.filter(r => r.is_booked === 1).length;
    const rate = (bedroomBooked / bedroomData.length * 100).toFixed(1);
    bedroomBookingRates[bed] = rate;
  });
  
  const bedroomSummary = Object.keys(bedroomBookingRates).sort()
    .map(bed => `${bed}-bed: ${bedroomBookingRates[bed]}%`)
    .join(', ');
  
  const bedroomOutput = `By bedrooms: ${bedroomSummary}\n`;
  console.log(bedroomOutput.trim());
  report += bedroomOutput;
  
  // ===== DATA QUALITY =====
  console.log('\nDATA QUALITY');
  report += '\nDATA QUALITY\n';
  
  let qualityIssues = [];
  
  numericFields.forEach(field => {
    const { missing, outliers, invalid } = statsResults[field];
    
    if (missing > 0) qualityIssues.push(`${fieldLabels[field]}: ${missing} missing values`);
    if (outliers.length > 0) qualityIssues.push(`${fieldLabels[field]}: ${outliers.length} outliers`);
    if (invalid.length > 0) qualityIssues.push(`${fieldLabels[field]}: ${invalid.length} invalid values`);
  });
  
  const qualityOutput = qualityIssues.length === 0 
    ? '✓ Dataset is clean (no missing values or outliers)\n'
    : `⚠️ Issues: ${qualityIssues.join(', ')}\n`;
  
  console.log(qualityOutput.trim());
  report += qualityOutput;
  
  // ===== CORRELATIONS =====
  console.log('MODEL 1: DAILY PRICE PREDICTION');
  console.log('Correlations with listing_price:');
  report += '\nMODEL 1: DAILY PRICE PREDICTION\n';
  report += 'Correlations with listing_price:\n';
  
  const priceValues = statsResults.listing_price.values;
  const priceCorrelations = {};
  
  ['surface_m2', 'bedrooms', 'location_score'].forEach(field => {
    const fieldValues = statsResults[field].values;
    const correlation = calculateCorrelation(fieldValues, priceValues);
    priceCorrelations[field] = correlation;
    
    let strength = 'weak';
    if (Math.abs(correlation) > 0.7) strength = 'strong';
    else if (Math.abs(correlation) > 0.4) strength = 'moderate';
    
    const direction = correlation > 0 ? 'positive' : 'negative';
    
    const output = `- ${fieldLabels[field]}: ${correlation.toFixed(2)} (${strength} ${direction})\n`;
    console.log(output.trim());
    report += output;
  });
  
  console.log('\nMODEL 2: OCCUPANCY/BOOKING PREDICTION');
  console.log('Correlations with is_booked:');
  report += '\nMODEL 2: OCCUPANCY/BOOKING PREDICTION\n';
  report += 'Correlations with is_booked:\n';
  
  const bookingValues = processedData.map(r => r.is_booked);
  const bookingCorrelations = {};
  
  ['surface_m2', 'bedrooms', 'location_score', 'listing_price'].forEach(field => {
    const fieldValues = statsResults[field].values;
    const correlation = calculateCorrelation(fieldValues, bookingValues);
    bookingCorrelations[field] = correlation;
    
    let strength = 'weak';
    if (Math.abs(correlation) > 0.5) strength = 'strong';
    else if (Math.abs(correlation) > 0.3) strength = 'moderate';
    
    const direction = correlation > 0 ? 'positive' : 'negative';
    
    let note = '';
    if (field === 'listing_price') {
      note = correlation < 0 ? ' (higher price → lower booking)' : ' (higher price → higher booking)';
    } else if (field === 'bedrooms') {
      note = correlation < 0 ? ' (more bedrooms → lower booking)' : ' (more bedrooms → higher booking)';
    }
    
    const output = `- ${fieldLabels[field]}: ${correlation.toFixed(2)} (${strength} ${direction}${note})\n`;
    console.log(output.trim());
    report += output;
  });
  
  // ===== MONTHLY REVENUE ESTIMATE =====
  console.log('\nMONTHLY REVENUE ESTIMATE');
  report += '\nMONTHLY REVENUE ESTIMATE\n';
  
  const exampleProperties = [1, 2, 3, 4];
  const revenueExamples = [];
  
  exampleProperties.forEach(bedrooms => {
    const bedroomData = processedData.filter(r => r.bedrooms === bedrooms);
    if (bedroomData.length === 0) return;
    
    const avgPrice = bedroomData.reduce((sum, r) => sum + r.listing_price, 0) / bedroomData.length;
    const bookedCount = bedroomData.filter(r => r.is_booked === 1).length;
    const avgOccupancy = bookedCount / bedroomData.length;
    const monthlyRevenue = avgPrice * 30 * avgOccupancy;
    
    revenueExamples.push({ bedrooms, avgPrice, avgOccupancy, monthlyRevenue });
    
    const output = `${bedrooms}-bedroom: €${avgPrice.toFixed(0)}/night × ${(avgOccupancy * 100).toFixed(1)}% occupancy = €${monthlyRevenue.toFixed(0)}/month\n`;
    console.log(output.trim());
    report += output;
  });
  
  report += '\n';
  
  // ===== KEY INSIGHTS =====
  console.log('\nKEY INSIGHTS');
  report += '\nKEY INSIGHTS\n';
  
  const insights = [];
  
  // Price prediction insights
  const strongPricePredictors = Object.entries(priceCorrelations)
    .filter(([_, corr]) => Math.abs(corr) > 0.6)
    .map(([field, _]) => fieldLabels[field]);
  
  if (strongPricePredictors.length > 0) {
    insights.push(`Price strongly correlated with: ${strongPricePredictors.join(', ')}`);
  }
  
  // Booking insights
  const bookingPredictors = Object.entries(bookingCorrelations)
    .filter(([_, corr]) => Math.abs(corr) > 0.1)
    .sort((a, b) => Math.abs(b[1]) - Math.abs(a[1]))
    .map(([field, corr]) => `${fieldLabels[field]} (${corr.toFixed(2)})`);
  
  if (bookingPredictors.length > 0) {
    insights.push(`Booking influenced by: ${bookingPredictors.join(', ')}`);
  }
  
  // Counterintuitive finding
  if (bookingCorrelations.listing_price > 0.1) {
    insights.push('Higher-priced properties have HIGHER booking rates (quality/demand signal)');
  }
  
  // Revenue optimization
  if (revenueExamples.length > 0) {
    const highestRevenue = revenueExamples.reduce((max, prop) => 
      prop.monthlyRevenue > max.monthlyRevenue ? prop : max
    );
    insights.push(`${highestRevenue.bedrooms}-bedroom properties generate highest revenue (€${highestRevenue.monthlyRevenue.toFixed(0)}/month)`);
  }
  
  insights.forEach((insight, idx) => {
    const output = `${idx + 1}. ${insight}\n`;
    console.log(output.trim());
    report += output;
  });
  
  // ===== RECOMMENDATIONS =====
  console.log('\nRECOMMENDATIONS FOR MODELING');
  report += '\nRECOMMENDATIONS FOR MODELING\n';
  
  const recommendations = [];
  
  recommendations.push('Build two separate models:');
  recommendations.push('  • Model 1: Price prediction (surface_m2, bedrooms → listing_price)');
  recommendations.push('  • Model 2: Occupancy prediction (listing_price, location_score → is_booked)');
  recommendations.push('  • Final: Monthly Revenue = Price × 30 × Occupancy');
  
  const maxPriceCorr = Math.max(...Object.values(priceCorrelations).map(Math.abs));
  if (maxPriceCorr > 0.7) {
    recommendations.push('Model 1: Use linear regression (strong linear correlations)');
  }
  
  const maxBookingCorr = Math.max(...Object.values(bookingCorrelations).map(Math.abs));
  if (maxBookingCorr < 0.3) {
    recommendations.push('Model 2: Use logistic regression or ensemble (weak correlations)');
    recommendations.push('Model 2: Add time features (day_of_week, month, season)');
  }
  
  recommendations.push('Use time-based train/test split (preserve time ordering)');
  
  const priceOutliers = statsResults.listing_price.outliers.length;
  if (priceOutliers > 0) {
    recommendations.push(`Investigate ${priceOutliers} price outliers before modeling`);
  }
  
  recommendations.forEach(rec => {
    const output = `✓ ${rec}\n`;
    console.log(output.trim());
    report += output;
  });
  
  // Save report
  const reportPath = path.join(__dirname, '../reports/data-analysis.txt');
  const fullReport = `EXPLORATORY DATA ANALYSIS REPORT
Generated: ${new Date().toISOString()}
Dataset: 2025_booking_history.csv

${'='.repeat(60)}

${report}
${'='.repeat(60)}

END OF REPORT
`;
  
  fs.writeFileSync(reportPath, fullReport);
  console.log(`\n✓ Detailed report saved to: ml/reports/data-analysis.txt`);
  console.log('');
}

// Run analysis
try {
  analyzeData();
} catch (error) {
  console.error('Error during analysis:', error.message);
  process.exit(1);
}

