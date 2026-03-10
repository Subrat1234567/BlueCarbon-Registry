const mongoose = require('mongoose');

const transactionSchema = new mongoose.Schema({
  project_id: { type: mongoose.Schema.Types.ObjectId, ref: 'Project' },
  credit_id: { type: mongoose.Schema.Types.ObjectId, ref: 'CarbonCredit' },
  from_user_id: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  to_user_id: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  type: {
    type: String,
    enum: ['mint', 'transfer', 'retire', 'burn'],
    required: true
  },
  amount: { type: Number, required: true, min: 0 },
  // Blockchain refs
  tx_hash: String,
  block_number: Number,
  network: { type: String, enum: ['polygon', 'ethereum', 'bsc'], default: 'polygon' },
  contract_address: String,
  token_id: String,
  // Metadata
  metadata: { type: mongoose.Schema.Types.Mixed, default: {} }
}, {
  timestamps: true
});

transactionSchema.index({ credit_id: 1, createdAt: -1 });
transactionSchema.index({ from_user_id: 1, to_user_id: 1 });
transactionSchema.index({ type: 1 });
transactionSchema.index({ tx_hash: 1 });

module.exports = mongoose.model('Transaction', transactionSchema);


