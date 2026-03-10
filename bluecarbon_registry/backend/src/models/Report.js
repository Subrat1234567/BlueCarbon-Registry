const mongoose = require('mongoose');

const reportSchema = new mongoose.Schema({
  name: { type: String, required: true },
  description: String,
  type: { type: String, enum: ['project_summary', 'credits_issued', 'iot_analytics', 'mrv_overview', 'custom'], default: 'custom' },
  // Query parameters used to generate the report
  params: { type: mongoose.Schema.Types.Mixed, default: {} },
  // Result snapshot stored as JSON for export/replay
  data: { type: mongoose.Schema.Types.Mixed, default: {} },
  format: { type: String, enum: ['json', 'csv', 'pdf'], default: 'json' },
  generated_by: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  generated_at: { type: Date, default: Date.now }
}, {
  timestamps: true
});

reportSchema.index({ type: 1, generated_at: -1 });
reportSchema.index({ name: 1 });

module.exports = mongoose.model('Report', reportSchema);


