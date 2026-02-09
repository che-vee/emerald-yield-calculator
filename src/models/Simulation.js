const mongoose = require('mongoose');

const yearResultSchema = {
  monthlyNet: {
    type: Number,
  },
  annual: {
    type: Number,
  },
  yield: {
    type: Number,
  }
};

const simulationSchema = new mongoose.Schema({
  email: {
    type: String,
    required: [true, 'Email is required'],
    lowercase: true,
    trim: true,
    match: [
      /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
      'Please provide a valid email address'
    ]
  },
  purchasePrice: {
    type: Number,
    required: [true, 'Purchase price is required'],
    min: [1, 'Purchase price must be at least 1']
  },
  monthlyRent: {
    type: Number,
    required: [true, 'Monthly rent is required'],
    min: [1, 'Monthly rent must be at least 1']
  },
  annualRentalFee: {
    type: Number,
    required: [true, 'Annual rental fee is required'],
    min: [0, 'Annual rental fee cannot be negative']
  },
  recommendedRent: {
    type: Number,
    required: false,
    min: [0, 'Recommended rent cannot be negative']
  },
  results: {
    year1: yearResultSchema,
    year2: yearResultSchema,
    year3: yearResultSchema,
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
}, {
  timestamps: true,
  toJSON: {
    transform: function(doc, ret) {
      delete ret.__v;
      return ret;
    }
  }
});

const Simulation = mongoose.model('Simulation', simulationSchema);

module.exports = Simulation;

