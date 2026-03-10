const mongoose = require('mongoose');

const verificationSchema = new mongoose.Schema({
  project_id: { type: mongoose.Schema.Types.ObjectId, ref: 'Project', required: true },
  verifier_id: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  status: {
    type: String,
    enum: ['pending', 'in_progress', 'approved', 'rejected'],
    default: 'pending'
  },
  priority: { type: String, enum: ['low', 'medium', 'high'], default: 'medium' },
  assigned_at: { type: Date, default: Date.now },
  due_date: Date,
  completed_at: Date,
  checklist_data: { type: mongoose.Schema.Types.Mixed, default: {} },
  verification_notes: String,
  carbon_credits_approved: { type: Number, default: 0 },
  carbon_credits_rejected: { type: Number, default: 0 },
  rejection_reason: String
}, {
  timestamps: true
});

verificationSchema.index({ project_id: 1 });
verificationSchema.index({ verifier_id: 1, status: 1 });
verificationSchema.index({ status: 1, priority: 1 });

module.exports = mongoose.model('Verification', verificationSchema);


