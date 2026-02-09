# 🏠 Emerald Stay - Rental Yield Calculator

A web-based rental yield calculator with machine learning-powered predictions for property investment analysis. Built for Emerald Stay to help potential investors estimate their property returns over 3 years with data-driven insights.


## 🎯 Overview

The Emerald Stay Rental Yield Calculator is a full-stack web application that helps property investors:

- **Calculate net rental returns** over a 3-year period with accurate commission modeling (30% Year 1, 25% Year 2, 20% Year 3+)
- **Get ML-powered pricing recommendations** based on historical booking data from 50+ properties
- **Validate investment assumptions** with data-driven occupancy rates and daily pricing predictions
- **Save and manage simulations** through an intuitive admin dashboard

## ✨ Features

### 🧮 **Rental Yield Calculator**

- Input property details (purchase price, monthly rent, annual fees)
- Automatic calculation of monthly net income for each year
- 3-year cumulative return with detailed breakdown
- Commission structure following emerald standards (30% → 25% → 20%)

### 🤖 **ML-Powered Predictions**

- **Daily Rate Prediction**: Linear regression model trained on 2025 booking history (R² = 0.9954)
- **Occupancy Analysis**: Statistical baseline from 50 properties with varying characteristics
- Property-specific pricing based on:
  - Surface area (m²)
  - Number of bedrooms
  - Location quality score (1-10)

### 📊 **Admin Dashboard**

- View all saved simulations in a searchable table
- Export capabilities for analysis

## ⚡ Quick Start

### Prerequisites

- **Docker & Docker Compose** (recommended) - [Install Docker](https://docs.docker.com/get-docker/)
- **OR** Node.js 20+ and MongoDB 7+ for local development

### Option 1: Docker Compose (Recommended)

**1. Clone the repository**

```bash
git clone https://github.com/che-vee/emerald-yield-calculator.git
cd emerald-yield-calculator
```

**2. Start the application**

```bash
docker compose up -d
```

**3. Access the application**

- **Application:** http://localhost:3000
- **Admin dashboard:** http://localhost:3000/admin

### Option 2: Local Development

**1. Clone repository**

```bash
git clone https://github.com/che-vee/emerald-yield-calculator.git
cd emerald-yield-calculator
```

**2. Install dependencies**

```bash
npm install
```

**3. Create environment file**

```bash
cp .env.example .env
```

**4. Start MongoDB**

```bash
docker compose up -d mongodb
```

**5. Start the application**

```bash
npm start
```

The application will be available at `http://localhost:3000`



## 🏗️ Technical Architecture

### Tech Stack

| Layer | Technology | Purpose |
|-------|-----------|---------|
| **Frontend** | EJS Templates, Bootstrap 5, Vanilla JS | Server-side rendering, responsive UI |
| **Backend** | Node.js, Express.js | RESTful API, business logic |
| **Database** | MongoDB, Mongoose | Document storage, schema validation |
| **ML/AI** | ml-regression library | Linear regression predictions |
| **Containerization** | Docker, Docker Compose | Consistent deployment environment |

### Project Structure

```
emerald-yield-calculator/
├── src/
│   ├── app.js                  # Express application entry point
│   ├── config/
│   │   ├── constants.js        # Application constants, validation rules
│   │   └── database.js         # MongoDB connection configuration
│   ├── middleware/
│   │   └── errorHandler.js     # Global error handling middleware
│   ├── models/
│   │   └── Simulation.js       # Mongoose schema for simulations
│   ├── routes/
│   │   └── api.js              # API routes (simulations, predictions)
│   ├── services/
│   │   ├── predictionService.js    # ML prediction logic
│   │   └── simulationService.js    # Business logic for simulations
│   ├── utils/
│   │   ├── calculations.js     # Yield calculation formulas
│   │   ├── validation.js       # Input validation utilities
│   │   └── errors.js           # Custom error classes
│   ├── views/
│   │   ├── calculator.ejs      # Main calculator interface
│   │   ├── admin.ejs           # Admin dashboard
│   │   ├── layout.ejs          # Base layout template
│   │   └── partials/           # Reusable view components
│   └── public/
│       ├── css/                # Stylesheets
│       ├── js/                 # Client-side JavaScript
│       └── images/             # Static assets
├── ml/
│   ├── data/
│   │   └── 2025_booking_history.csv    # Training dataset
│   ├── models/
│   │   ├── daily-rate-model.json       # Trained rate prediction model
│   │   └── occupancy-model.json        # Occupancy statistics
│   ├── scripts/
│   │   ├── 1-analyze-data.js           # Data exploration
│   │   ├── 2-train-rate-model.js       # Model training
│   │   └── 3-calculate-occupancy-stats.js  # Occupancy analysis
│   └── reports/
│       └── data-analysis.txt           # Analysis findings
├── docker-compose.yml          # Multi-container orchestration
├── Dockerfile                  # Application container definition
├── package.json                # Node.js dependencies
└── README.md                   # This file
```

### Data Flow

```
User Input → Client Validation → API Request → Server Validation
    ↓
Business Logic (calculations.js + simulationService.js)
    ↓
ML Predictions (predictionService.js) ← Trained Models (ml/models/)
    ↓
Database Storage (MongoDB/Mongoose)
    ↓
JSON Response → Client UI Update
```

### Calculation Logic

The yield calculation follows these steps for each year:

**Step 1: Calculate Annual Gross Rent**
- Annual Gross Rent = Monthly Rent × 12

**Step 2: Determine Commission Rate**
- Year 1: 30%
- Year 2: 25%
- Year 3+: 20%

**Step 3: Calculate Management Commission**
- Management Commission = Annual Gross Rent × Commission Rate

**Step 4: Calculate Annual Net Income**
- Annual Net Income = Annual Gross Rent - Annual Rental Fee - Management Commission

**Step 5: Calculate Monthly Net Income**
- Monthly Net Income = Annual Net Income ÷ 12

**Step 6: Calculate Yield Percentage**
- Yield Percentage = (Annual Net Income ÷ Purchase Price) × 100

**3-Year Cumulative Return:**
- Total Net Income = Year 1 Net Income + Year 2 Net Income + Year 3 Net Income
- Total Return % = (Total Net Income ÷ Purchase Price) × 100

## 📡 API Documentation

### Endpoints

- **POST /api/simulations** - Creates and saves a new rental yield simulation

- **GET /api/simulations** - Returns all simulations from the database as a JSON array

- **POST /api/pricing-recommendation** - Returns ML-based pricing recommendations for short-term rental properties

## 🤖 Machine Learning Models

### Daily Rate Prediction Model

**Type:** Multiple Linear Regression  
**Training Data:** 2025 booking history  
**Performance:** R² = 0.9954 

**Features:**

- `surface_m2`: Property size in square meters 
- `bedrooms`: Number of bedrooms 
- `location_score`: Location quality rating

### Occupancy Analysis

**Type:** Statistical Baseline  
**Data Source:** Historical booking patterns from 50 properties  
**Baseline Occupancy:** ~42.5%

**Methodology:**

- Analyzed booking frequency across property types
- Calculated average occupancy rates by season
- Provided conservative baseline for revenue projections

### Model Training

To retrain models with new data, run the following scripts in order:

**1. Analyze new dataset**

```bash
node ml/scripts/1-analyze-data.js
```

**2. Train daily rate model**

```bash
node ml/scripts/2-train-rate-model.js
```

**3. Calculate occupancy statistics**

```bash
node ml/scripts/3-calculate-occupancy-stats.js
```

Models are saved as JSON files in `ml/models/` and loaded at application startup.

## 🔍 Troubleshooting

### Cannot connect to MongoDB

**Check if MongoDB is running**

```bash
docker ps | grep mongo
```

**Start MongoDB**

```bash
docker compose up -d mongodb
```

**Verify connection string**

```bash
echo $MONGODB_URI
```

### Port 3000 already in use

**Find process using port 3000**

```bash
lsof -i :3000
```

**Change port in .env or use different port**

```bash
PORT=3001 npm start
```

### ML models not loading

**Verify models exist**

```bash
ls -la ml/models/
```

**Retrain models if missing**

```bash
node ml/scripts/2-train-rate-model.js
node ml/scripts/3-calculate-occupancy-stats.js
```

### Docker build fails

**Clear Docker cache and rebuild**

```bash
docker builder prune -a
docker compose build --no-cache
```

## 📄 License

This project is licensed under the ISC License

