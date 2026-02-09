const fs = require('fs');
const path = require('path');
const { MultivariateLinearRegression } = require('ml-regression');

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

// Aggregate time series data by property
function aggregateByProperty(data) {
  const propertyMap = new Map();
  
  data.forEach(row => {
    const propId = row.property_id;
    
    if (!propertyMap.has(propId)) {
      // First occurrence - store property characteristics
      propertyMap.set(propId, {
        property_id: propId,
        surface_m2: parseFloat(row.surface_m2),
        bedrooms: parseInt(row.bedrooms),
        location_score: parseFloat(row.location_score),
        prices: [],
        dates: []
      });
    }
    
    // Add daily price to the list
    const property = propertyMap.get(propId);
    property.prices.push(parseFloat(row.listing_price));
    property.dates.push(row.date);
  });
  
  // Calculate average daily rate for each property
  const aggregatedData = [];
  propertyMap.forEach((property) => {
    // Filter out any NaN values
    const validPrices = property.prices.filter(p => !isNaN(p));
    
    if (validPrices.length > 0 && 
        !isNaN(property.surface_m2) && 
        !isNaN(property.bedrooms) && 
        !isNaN(property.location_score)) {
      
      const avgPrice = validPrices.reduce((sum, p) => sum + p, 0) / validPrices.length;
      
      aggregatedData.push({
        property_id: property.property_id,
        surface_m2: property.surface_m2,
        bedrooms: property.bedrooms,
        location_score: property.location_score,
        avg_daily_rate: avgPrice,
        num_observations: validPrices.length
      });
    }
  });
  
  return aggregatedData;
}

// Calculate R² score
function calculateR2(actual, predicted) {
  const meanActual = actual.reduce((sum, val) => sum + val, 0) / actual.length;
  
  const ssTotal = actual.reduce((sum, val) => sum + Math.pow(val - meanActual, 2), 0);
  const ssResidual = actual.reduce((sum, val, i) => sum + Math.pow(val - predicted[i], 2), 0);
  
  return 1 - (ssResidual / ssTotal);
}

// Calculate Mean Absolute Error
function calculateMAE(actual, predicted) {
  const absoluteErrors = actual.map((val, i) => Math.abs(val - predicted[i]));
  return absoluteErrors.reduce((sum, err) => sum + err, 0) / absoluteErrors.length;
}

// Main training function
function trainDailyRateModel() {
  console.log('\n🎯 DAILY RATE MODEL (Time Series Aggregated)');
  console.log('============================================\n');
  
  // Load data
  const dataPath = path.join(__dirname, '../data/2025_booking_history.csv');
  const { data } = parseCSV(dataPath);
  console.log(`Loaded ${data.length} rows (property-day combinations)\n`);
  
  // Aggregate by property
  const aggregatedData = aggregateByProperty(data);
  console.log(`Aggregated to ${aggregatedData.length} unique properties\n`);
  
  // Create features and target
  const X = aggregatedData.map(prop => [
    prop.surface_m2,
    prop.bedrooms,
    prop.location_score
  ]);
  
  const y = aggregatedData.map(prop => [prop.avg_daily_rate]); // 2D array for multivariate
  
  console.log('Training Linear Regression model...');
  
  // Train model
  const model = new MultivariateLinearRegression(X, y);
  
  // Make predictions on training data
  const predictions = X.map(features => model.predict(features)[0]); // Extract scalar from array
  const yFlat = y.map(val => val[0]); // Flatten for comparison
  
  // Evaluate model
  const r2Score = calculateR2(yFlat, predictions);
  const mae = calculateMAE(yFlat, predictions);
  
  console.log('\nModel Performance:');
  console.log(`- R² Score: ${r2Score.toFixed(3)} (${(r2Score * 100).toFixed(1)}% variance explained)`);
  console.log(`- Mean Absolute Error: €${mae.toFixed(2)}`);
  console.log(`- RMSE: €${Math.sqrt(predictions.reduce((sum, pred, i) => sum + Math.pow(pred - yFlat[i], 2), 0) / predictions.length).toFixed(2)}\n`);
  
  // Show example predictions
  console.log('Example Predictions:');
  
  const examples = [
    { surface_m2: 50, bedrooms: 2, location_score: 8.5 },
    { surface_m2: 75, bedrooms: 3, location_score: 9.0 },
    { surface_m2: 100, bedrooms: 4, location_score: 8.0 }
  ];
  
  examples.forEach(ex => {
    const features = [ex.surface_m2, ex.bedrooms, ex.location_score];
    const prediction = model.predict(features)[0]; // Extract scalar
    console.log(`[${ex.surface_m2}m², ${ex.bedrooms} bed, score ${ex.location_score}] → €${prediction.toFixed(2)}/night`);
  });
  
  // Get actual property examples for comparison
  console.log('\nActual vs Predicted (3 random properties):');
  const sampleIndices = [];
  for (let i = 0; i < 3; i++) {
    sampleIndices.push(Math.floor(Math.random() * aggregatedData.length));
  }
  
  sampleIndices.forEach(idx => {
    const prop = aggregatedData[idx];
    const prediction = predictions[idx];
    const error = Math.abs(prediction - prop.avg_daily_rate);
    console.log(`${prop.property_id}: [${prop.surface_m2}m², ${prop.bedrooms} bed, score ${prop.location_score}]`);
    console.log(`  Actual: €${prop.avg_daily_rate.toFixed(2)}, Predicted: €${prediction.toFixed(2)}, Error: €${error.toFixed(2)}`);
  });
  
  // Prepare model for saving
  const modelData = {
    type: 'MultivariateLinearRegression',
    purpose: 'Predict average daily rate for short-term rentals',
    version: '1.0.0',
    weights: model.weights,
    metadata: {
      trainedOn: new Date().toISOString(),
      uniqueProperties: aggregatedData.length,
      rawDataRows: data.length,
      timeSeriesAggregated: true,
      aggregationMethod: 'average daily rate per property',
      r2Score: parseFloat(r2Score.toFixed(4)),
      meanAbsoluteError: parseFloat(mae.toFixed(2)),
      rmse: parseFloat(Math.sqrt(predictions.reduce((sum, pred, i) => sum + Math.pow(pred - yFlat[i], 2), 0) / predictions.length).toFixed(2)),
      features: ['surface_m2', 'bedrooms', 'location_score'],
      target: 'avg_daily_rate',
      currency: 'EUR',
      dataRange: {
        surface_m2: {
          min: Math.min(...aggregatedData.map(p => p.surface_m2)),
          max: Math.max(...aggregatedData.map(p => p.surface_m2))
        },
        bedrooms: {
          min: Math.min(...aggregatedData.map(p => p.bedrooms)),
          max: Math.max(...aggregatedData.map(p => p.bedrooms))
        },
        location_score: {
          min: Math.min(...aggregatedData.map(p => p.location_score)),
          max: Math.max(...aggregatedData.map(p => p.location_score))
        },
        avg_daily_rate: {
          min: Math.min(...yFlat),
          max: Math.max(...yFlat),
          mean: yFlat.reduce((sum, val) => sum + val, 0) / yFlat.length
        }
      }
    }
  };
  
  // Create models directory if it doesn't exist
  const modelsDir = path.join(__dirname, '../models');
  if (!fs.existsSync(modelsDir)) {
    fs.mkdirSync(modelsDir, { recursive: true });
  }
  
  // Save model
  const modelPath = path.join(modelsDir, 'daily-rate-model.json');
  fs.writeFileSync(modelPath, JSON.stringify(modelData, null, 2));
  
  console.log('\n✅ Model saved to ml/models/daily-rate-model.json');
  
  // Show model equation
  console.log('\n📐 Model Equation:');
  const weights = model.weights.map(w => w[0]);
  console.log(`daily_rate = ${weights[0].toFixed(2)} + ${weights[1].toFixed(2)} × surface_m2 + ${weights[2].toFixed(2)} × bedrooms + ${weights[3].toFixed(2)} × location_score`);
  
  console.log('\n✨ Model training complete!\n');
}

// Run training
try {
  trainDailyRateModel();
} catch (error) {
  console.error('Error during model training:', error.message);
  console.error(error.stack);
  process.exit(1);
}

