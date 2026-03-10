const mongoose = require('mongoose');

const contractSchema = new mongoose.Schema({
  name: { type: String, required: true },
  network: { type: String, enum: ['polygon', 'ethereum', 'bsc'], default: 'polygon' },
  address: { type: String, required: true, unique: true },
  abi: { type: Array, default: [] },
  bytecode: String,
  deployed_block: Number,
  verified: { type: Boolean, default: false },
  version: String,
  metadata: { type: mongoose.Schema.Types.Mixed, default: {} }
}, {
  timestamps: true
});

contractSchema.index({ network: 1, address: 1 }, { unique: true });

module.exports = mongoose.model('Contract', contractSchema);


