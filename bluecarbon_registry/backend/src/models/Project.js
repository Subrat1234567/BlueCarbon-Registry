const mongoose = require('mongoose');

const projectSchema = new mongoose.Schema({
  owner_id: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  name: {
    type: String,
    required: true,
    trim: true
  },
  description: {
    type: String,
    required: true
  },
  ecosystem_type: {
    type: String,
    required: true,
    enum: ['mangroves', 'seagrass', 'salt_marshes', 'wetlands', 'other']
  },
  project_type: {
    type: String,
    required: true,
    enum: ['restoration', 'conservation', 'protection', 'enhancement']
  },
  status: {
    type: String,
    enum: ['draft', 'submitted', 'under_review', 'approved', 'rejected'],
    default: 'draft'
  },
  priority: {
    type: String,
    enum: ['low', 'medium', 'high'],
    default: 'medium'
  },
  start_date: {
    type: Date,
    required: true
  },
  end_date: {
    type: Date,
    required: true
  },
  project_scale: {
    type: String,
    enum: ['small', 'medium', 'large', 'mega']
  },
  expected_sequestration: {
    type: Number,
    min: 0
  },
  funding_source: {
    type: String
  },
  partners: {
    type: [String],
    default: []
  },
  certifications: {
    type: [String],
    default: []
  },
  // Location data
  location: {
    country: {
      type: String,
      required: true
    },
    region: {
      type: String,
      required: true
    },
    city: {
      type: String,
      required: true
    },
    postal_code: String,
    water_body_type: String,
    water_body_name: String,
    center_latitude: {
      type: Number,
      required: true,
      min: -90,
      max: 90
    },
    center_longitude: {
      type: Number,
      required: true,
      min: -180,
      max: 180
    },
    boundary_coordinates: {
      type: [[Number]], // Array of [lat, lng] pairs
      default: []
    }
  },
  // Technical specifications
  technical_specs: {
    area_hectares: Number,
    baseline_carbon_stock: Number,
    target_carbon_stock: Number,
    methodology: String,
    verification_standard: String,
    monitoring_frequency: {
      type: String,
      enum: ['daily', 'weekly', 'monthly', 'quarterly'],
      default: 'monthly'
    }
  },
  // Documents and files
  documents: [{
    name: String,
    type: String,
    url: String,
    hash: String,
    uploaded_at: {
      type: Date,
      default: Date.now
    }
  }],
  // IoT sensors
  sensors: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'IoTSensor'
  }],
  // Carbon credits
  carbon_credits: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'CarbonCredit'
  }],
  // Verification data
  verifications: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Verification'
  }]
}, {
  timestamps: true
});

// Indexes
projectSchema.index({ owner_id: 1 });
projectSchema.index({ status: 1 });
projectSchema.index({ ecosystem_type: 1 });
projectSchema.index({ 'location.center_latitude': 1, 'location.center_longitude': 1 });
projectSchema.index({ start_date: 1, end_date: 1 });

// Geospatial index for location queries
projectSchema.index({ 'location.center_latitude': 1, 'location.center_longitude': 1 }, { 
  name: 'location_2dsphere',
  background: true 
});

// Virtual for total carbon credits
projectSchema.virtual('total_carbon_credits').get(function() {
  return this.carbon_credits.reduce((total, credit) => total + credit.amount, 0);
});

// Virtual for project duration in days
projectSchema.virtual('duration_days').get(function() {
  return Math.ceil((this.end_date - this.start_date) / (1000 * 60 * 60 * 24));
});

module.exports = mongoose.model('Project', projectSchema);
