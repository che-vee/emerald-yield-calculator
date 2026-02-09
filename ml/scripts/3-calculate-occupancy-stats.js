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

// Aggregate by property and calculate occupancy rate
function aggregateByProperty(data) {
  const propertyMap = new Map();
  
  data.forEach(row => {
    const propId = row.property_id;
    
    if (!propertyMap.has(propId)) {
      propertyMap.set(propId, {
        property_id: propId,
        surface_m2: parseFloat(row.surface_m2),
        bedrooms: parseInt(row.bedrooms),
        location_score: parseFloat(row.location_score),
        prices: [],
        total_days: 0,
        booked_days: 0
      });
    }
    
    const property = propertyMap.get(propId);
    property.prices.push(parseFloat(row.listing_price));
    property.total_days++;
    
    if (parseInt(row.is_booked) === 1) {
      property.booked_days++;
    }
  });
  
  const aggregatedData = [];
  propertyMap.forEach((property) => {
    const validPrices = property.prices.filter(p => !isNaN(p));
    
    if (validPrices.length > 0 && property.total_days > 0) {
      const avgPrice = validPrices.reduce((sum, p) => sum + p, 0) / validPrices.length;
      const occupancyRate = property.booked_days / property.total_days;
      
      aggregatedData.push({
        property_id: property.property_id,
        surface_m2: property.surface_m2,
        bedrooms: property.bedrooms,
        location_score: property.location_score,
        avg_daily_rate: avgPrice,
        total_days: property.total_days,
        booked_days: property.booked_days,
        occupancy_rate: occupancyRate
      });
    }
  });
  
  return aggregatedData;
}

// Calculate occupancy statistics
function calculateOccupancyStats() {
  console.log('\n📊 OCCUPANCY STATISTICS CALCULATOR');
  console.log('===================================\n');
  
  // Load data
  const dataPath = path.join(__dirname, '../data/2025_booking_history.csv');
  const { data } = parseCSV(dataPath);
  console.log(`Loaded ${data.length} rows (property-day combinations)\n`);
  
  // Aggregate by property
  const aggregatedData = aggregateByProperty(data);
  console.log(`Aggregated to ${aggregatedData.length} unique properties\n`);
  
  // Calculate overall occupancy statistics
  const occupancyRates = aggregatedData.map(p => p.occupancy_rate);
  const avgOccupancy = occupancyRates.reduce((sum, r) => sum + r, 0) / occupancyRates.length;
  const minOccupancy = Math.min(...occupancyRates);
  const maxOccupancy = Math.max(...occupancyRates);
  
  console.log('Overall Occupancy Statistics:');
  console.log(`- Average: ${(avgOccupancy * 100).toFixed(1)}%`);
  console.log(`- Range: ${(minOccupancy * 100).toFixed(1)}% - ${(maxOccupancy * 100).toFixed(1)}%\n`);
  
  // Calculate occupancy by bedrooms
  const bedroomOccupancy = {};
  const bedroomSummary = [];
  [1, 2, 3, 4].forEach(bed => {
    const bedroomProps = aggregatedData.filter(p => p.bedrooms === bed);
    if (bedroomProps.length > 0) {
      const avgOcc = bedroomProps.reduce((sum, p) => sum + p.occupancy_rate, 0) / bedroomProps.length;
      bedroomOccupancy[bed] = avgOcc;
      bedroomSummary.push(`${bed}-bed: ${(avgOcc * 100).toFixed(1)}%`);
    }
  });
  
  if (bedroomSummary.length > 0) {
    console.log(`By bedrooms: ${bedroomSummary.join(', ')}\n`);
  }
  
  const avgDaysPerProperty = aggregatedData.reduce((sum, p) => sum + p.total_days, 0) / aggregatedData.length;
  
  // Prepare statistics for saving
  const statsData = {
    type: 'OccupancyStatistics',
    purpose: 'Historical average occupancy rates for baseline predictions',
    version: '1.0.0',
    calculatedOn: new Date().toISOString(),
    dataSource: '2025_booking_history.csv',
    statistics: {
      overallAverageOccupancy: parseFloat(avgOccupancy.toFixed(4)),
      minOccupancy: parseFloat(minOccupancy.toFixed(4)),
      maxOccupancy: parseFloat(maxOccupancy.toFixed(4)),
      byBedrooms: bedroomOccupancy,
      sampleSize: aggregatedData.length,
      totalPropertyDays: data.length,
      avgDaysPerProperty: Math.round(avgDaysPerProperty)
    },
    recommendation: 'Use overallAverageOccupancy as baseline prediction (property features have weak correlation with occupancy)'
  };
  
  // Create models directory if it doesn't exist
  const modelsDir = path.join(__dirname, '../models');
  if (!fs.existsSync(modelsDir)) {
    fs.mkdirSync(modelsDir, { recursive: true });
  }
  
  // Save statistics
  const statsPath = path.join(modelsDir, 'occupancy-model.json');
  fs.writeFileSync(statsPath, JSON.stringify(statsData, null, 2));
  
  console.log(`✅ Statistics saved to ml/models/occupancy-model.json`);
  console.log(`\n💡 Baseline Prediction: ${(avgOccupancy * 100).toFixed(1)}% occupancy\n`);
}

// Run calculation
try {
  calculateOccupancyStats();
} catch (error) {
  console.error('Error calculating occupancy statistics:', error.message);
  console.error(error.stack);
  process.exit(1);
}

