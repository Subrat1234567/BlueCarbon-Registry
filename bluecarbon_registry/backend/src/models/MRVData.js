const mongoose = require('mongoose');

const mrvDataSchema = new mongoose.Schema({
  project_id: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Project',
    required: true
  },
  data_type: {
    type: String,
    enum: ['satellite', 'drone', 'iot', 'field_measurement', 'manual_survey', 'other'],
    required: true
  },
  data_source: {
    type: String,
    enum: ['sentinel', 'landsat', 'planet', 'drone', 'esp8266', 'manual', 'other'],
    default: 'other'
  },
  // File storage (IPFS or local path)
  file_name: String,
  file_path: String,
  file_hash: String,
  mime_type: String,
  file_size: Number,
  ipfs_cid: String,
  // Processing & validation
  status: {
    type: String,
    enum: ['uploaded', 'processing', 'processed', 'verified', 'rejected', 'error'],
    default: 'uploaded'
  },
  processing_results: {
    type: mongoose.Schema.Types.Mixed,
    default: {}
  },
  data_quality_score: Number,
  carbon_sequestration: Number,
  processing_notes: String,
  processed_by: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  processed_at: Date,
  // Arbitrary metadata
  metadata: {
    type: mongoose.Schema.Types.Mixed,
    default: {}
  }
}, {
  timestamps: true
});

mrvDataSchema.index({ project_id: 1, createdAt: -1 });
mrvDataSchema.index({ data_type: 1, status: 1 });
mrvDataSchema.index({ ipfs_cid: 1 });
mrvDataSchema.index({ file_hash: 1 });

module.exports = mongoose.model('MRVData', mrvDataSchema);


