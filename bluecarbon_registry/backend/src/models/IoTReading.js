const mongoose = require('mongoose');

const iotReadingSchema = new mongoose.Schema({
  sensor_id: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'IoTSensor',
    required: true
  },
  device_id: {
    type: String,
    required: true
  },
  reading_type: {
    type: String,
    required: true,
    enum: ['temperature', 'humidity', 'soil_moisture', 'ph', 'gps', 'battery', 'signal_strength', 'co2']
  },
  value: {
    type: Number,
    required: true
  },
  unit: {
    type: String,
    required: true,
    enum: ['celsius', 'fahrenheit', 'percent', 'ph', 'volts', 'dbm', 'meters', 'degrees', 'ppm']
  },
  // Location data
  location: {
    latitude: {
      type: Number,
      min: -90,
      max: 90
    },
    longitude: {
      type: Number,
      min: -180,
      max: 180
    },
    altitude: Number,
    accuracy: Number
  },
  // Environmental conditions
  environmental: {
    temperature: Number,
    humidity: Number,
    soil_moisture: Number,
    ph: Number,
    pressure: Number
  },
  // Device status
  device_status: {
    battery_level: {
      type: Number,
      min: 0,
      max: 100
    },
    signal_strength: Number, // dBm
    wifi_connected: Boolean,
    gps_fix: Boolean,
    memory_usage: Number
  },
  // Data quality
  quality: {
    score: {
      type: Number,
      min: 0,
      max: 100,
      default: 100
    },
    flags: [{
      type: String,
      enum: ['out_of_range', 'sensor_error', 'communication_error', 'calibration_needed']
    }],
    validated: {
      type: Boolean,
      default: false
    },
    validated_at: Date,
    validated_by: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    }
  },
  // Processing status
  processing_status: {
    type: String,
    enum: ['raw', 'processed', 'validated', 'rejected'],
    default: 'raw'
  },
  processing_notes: String,
  // Timestamps
  reading_timestamp: {
    type: Date,
    required: true,
    default: Date.now
  },
  received_at: {
    type: Date,
    default: Date.now
  },
  processed_at: Date,
  // Metadata
  metadata: {
    type: mongoose.Schema.Types.Mixed,
    default: {}
  }
}, {
  timestamps: true
});

// Indexes
iotReadingSchema.index({ sensor_id: 1 });
iotReadingSchema.index({ device_id: 1 });
iotReadingSchema.index({ reading_type: 1 });
iotReadingSchema.index({ reading_timestamp: 1 });
iotReadingSchema.index({ processing_status: 1 });
iotReadingSchema.index({ 'quality.validated': 1 });
iotReadingSchema.index({ 'location.latitude': 1, 'location.longitude': 1 });

// Compound indexes for efficient queries
iotReadingSchema.index({ sensor_id: 1, reading_timestamp: -1 });
iotReadingSchema.index({ device_id: 1, reading_type: 1, reading_timestamp: -1 });

// Geospatial index for location-based queries
iotReadingSchema.index({ 'location.latitude': 1, 'location.longitude': 1 }, { 
  name: 'reading_location_2dsphere',
  background: true 
});

// TTL index for automatic cleanup of old readings (optional)
// iotReadingSchema.index({ reading_timestamp: 1 }, { expireAfterSeconds: 31536000 }); // 1 year

// Virtual for data age
iotReadingSchema.virtual('data_age_hours').get(function() {
  return Math.floor((new Date() - this.reading_timestamp) / (1000 * 60 * 60));
});

// Method to validate reading
iotReadingSchema.methods.validateReading = function(validatorId, qualityScore, flags = []) {
  this.quality.validated = true;
  this.quality.validated_at = new Date();
  this.quality.validated_by = validatorId;
  this.quality.score = qualityScore;
  this.quality.flags = flags;
  this.processing_status = qualityScore >= 80 ? 'validated' : 'rejected';
  this.processed_at = new Date();
  return this.save();
};

// Method to flag reading
iotReadingSchema.methods.flagReading = function(flag, notes = '') {
  if (!this.quality.flags.includes(flag)) {
    this.quality.flags.push(flag);
  }
  this.processing_notes = notes;
  this.processing_status = 'rejected';
  return this.save();
};

// Static method to get readings by sensor and time range
iotReadingSchema.statics.getBySensorAndTimeRange = function(sensorId, startDate, endDate, readingType = null) {
  const query = {
    sensor_id: sensorId,
    reading_timestamp: {
      $gte: startDate,
      $lte: endDate
    }
  };
  
  if (readingType) {
    query.reading_type = readingType;
  }
  
  return this.find(query).sort({ reading_timestamp: -1 });
};

// Static method to get latest reading by sensor
iotReadingSchema.statics.getLatestBySensor = function(sensorId, readingType = null) {
  const query = { sensor_id: sensorId };
  if (readingType) query.reading_type = readingType;
  
  return this.findOne(query).sort({ reading_timestamp: -1 });
};

// Static method to get aggregated data
iotReadingSchema.statics.getAggregatedData = function(sensorId, startDate, endDate, readingType, aggregation = 'avg') {
  const matchStage = {
    sensor_id: mongoose.Types.ObjectId(sensorId),
    reading_timestamp: { $gte: startDate, $lte: endDate }
  };
  
  if (readingType) matchStage.reading_type = readingType;
  
  const groupStage = {
    _id: null,
    avg_value: { $avg: '$value' },
    min_value: { $min: '$value' },
    max_value: { $max: '$value' },
    count: { $sum: 1 }
  };
  
  return this.aggregate([
    { $match: matchStage },
    { $group: groupStage }
  ]);
};

module.exports = mongoose.model('IoTReading', iotReadingSchema);
