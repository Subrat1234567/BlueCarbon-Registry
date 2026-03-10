const mongoose = require('mongoose');

const iotSensorSchema = new mongoose.Schema({
  project_id: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Project',
    required: true
  },
  device_id: {
    type: String,
    required: true,
    unique: true
  },
  device_name: {
    type: String,
    required: true
  },
  sensor_type: {
    type: String,
    required: true,
    enum: ['environmental', 'gps', 'water_quality', 'soil', 'weather']
  },
  location: {
    name: String,
    latitude: {
      type: Number,
      required: true,
      min: -90,
      max: 90
    },
    longitude: {
      type: Number,
      required: true,
      min: -180,
      max: 180
    },
    elevation: Number,
    accuracy: Number
  },
  status: {
    type: String,
    enum: ['active', 'inactive', 'maintenance', 'offline'],
    default: 'active'
  },
  // Hardware specifications
  hardware: {
    model: String,
    manufacturer: String,
    firmware_version: String,
    battery_level: {
      type: Number,
      min: 0,
      max: 100
    },
    last_maintenance: Date,
    next_maintenance: Date
  },
  // Sensor capabilities
  capabilities: {
    temperature: Boolean,
    humidity: Boolean,
    soil_moisture: Boolean,
    ph: Boolean,
    gps: Boolean,
    battery_monitoring: Boolean
  },
  // Configuration
  configuration: {
    reading_interval: {
      type: Number,
      default: 300000 // 5 minutes in milliseconds
    },
    transmission_interval: {
      type: Number,
      default: 900000 // 15 minutes in milliseconds
    },
    wifi_credentials: {
      ssid: String,
      password: String // Should be encrypted in production
    },
    server_endpoint: String
  },
  // Calibration data
  calibration: {
    temperature_offset: { type: Number, default: 0 },
    humidity_offset: { type: Number, default: 0 },
    soil_moisture_offset: { type: Number, default: 0 },
    ph_offset: { type: Number, default: 0 },
    calibrated_at: Date,
    calibrated_by: String
  },
  // Performance metrics
  performance: {
    total_readings: { type: Number, default: 0 },
    successful_transmissions: { type: Number, default: 0 },
    failed_transmissions: { type: Number, default: 0 },
    uptime_percentage: { type: Number, default: 100 },
    last_reading_at: Date,
    last_transmission_at: Date
  },
  // Metadata
  metadata: {
    type: mongoose.Schema.Types.Mixed,
    default: {}
  }
}, {
  timestamps: true
});

// Indexes
iotSensorSchema.index({ project_id: 1 });
iotSensorSchema.index({ device_id: 1 });
iotSensorSchema.index({ status: 1 });
iotSensorSchema.index({ 'location.latitude': 1, 'location.longitude': 1 });
iotSensorSchema.index({ 'performance.last_reading_at': 1 });

// Geospatial index for location queries
iotSensorSchema.index({ 'location.latitude': 1, 'location.longitude': 1 }, { 
  name: 'sensor_location_2dsphere',
  background: true 
});

// Virtual for transmission success rate
iotSensorSchema.virtual('transmission_success_rate').get(function() {
  const total = this.performance.successful_transmissions + this.performance.failed_transmissions;
  return total > 0 ? (this.performance.successful_transmissions / total) * 100 : 0;
});

// Method to update performance metrics
iotSensorSchema.methods.updatePerformance = function(success, readingData = null) {
  this.performance.total_readings += 1;
  
  if (success) {
    this.performance.successful_transmissions += 1;
    this.performance.last_transmission_at = new Date();
  } else {
    this.performance.failed_transmissions += 1;
  }
  
  if (readingData) {
    this.performance.last_reading_at = new Date();
    this.hardware.battery_level = readingData.battery_level || this.hardware.battery_level;
  }
  
  // Calculate uptime percentage (simplified)
  const totalTransmissions = this.performance.successful_transmissions + this.performance.failed_transmissions;
  this.performance.uptime_percentage = totalTransmissions > 0 ? 
    (this.performance.successful_transmissions / totalTransmissions) * 100 : 100;
  
  return this.save();
};

// Method to check if sensor needs maintenance
iotSensorSchema.methods.needsMaintenance = function() {
  if (!this.hardware.next_maintenance) return false;
  return new Date() >= this.hardware.next_maintenance;
};

// Static method to get sensors by project
iotSensorSchema.statics.getByProject = function(projectId, status = null) {
  const query = { project_id: projectId };
  if (status) query.status = status;
  return this.find(query).populate('project_id', 'name ecosystem_type');
};

module.exports = mongoose.model('IoTSensor', iotSensorSchema);
