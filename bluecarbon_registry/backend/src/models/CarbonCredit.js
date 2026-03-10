const mongoose = require('mongoose');

const carbonCreditSchema = new mongoose.Schema({
  project_id: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Project',
    required: true
  },
  verification_id: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Verification',
    required: true
  },
  owner_id: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  credit_id: {
    type: String,
    unique: true,
    required: true
  },
  amount: {
    type: Number,
    required: true,
    min: 0
  },
  status: {
    type: String,
    enum: ['issued', 'retired', 'transferred', 'burned'],
    default: 'issued'
  },
  vintage_year: {
    type: Number,
    required: true
  },
  credit_type: {
    type: String,
    enum: ['blue_carbon', 'forest_carbon', 'soil_carbon', 'other'],
    default: 'blue_carbon'
  },
  methodology: {
    type: String,
    required: true
  },
  verification_standard: {
    type: String
  },
  // Blockchain integration
  blockchain: {
    token_id: String, // ERC-721 token ID
    transaction_hash: String,
    contract_address: String,
    network: {
      type: String,
      enum: ['polygon', 'ethereum', 'bsc'],
      default: 'polygon'
    },
    block_number: Number,
    gas_used: Number
  },
  issued_at: {
    type: Date,
    default: Date.now
  },
  retired_at: {
    type: Date
  },
  retirement_reason: {
    type: String
  },
  retirement_data: {
    type: mongoose.Schema.Types.Mixed,
    default: {}
  },
  // Transfer history
  transfer_history: [{
    from: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    to: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    amount: Number,
    transaction_hash: String,
    transferred_at: {
      type: Date,
      default: Date.now
    },
    reason: String
  }],
  // Metadata
  metadata: {
    type: mongoose.Schema.Types.Mixed,
    default: {}
  }
}, {
  timestamps: true
});

// Indexes
carbonCreditSchema.index({ project_id: 1 });
carbonCreditSchema.index({ owner_id: 1 });
carbonCreditSchema.index({ status: 1 });
carbonCreditSchema.index({ credit_id: 1 });
carbonCreditSchema.index({ vintage_year: 1 });
carbonCreditSchema.index({ 'blockchain.transaction_hash': 1 });
carbonCreditSchema.index({ 'blockchain.token_id': 1 });

// Virtual for current owner
carbonCreditSchema.virtual('current_owner').get(function() {
  if (this.transfer_history.length > 0) {
    return this.transfer_history[this.transfer_history.length - 1].to;
  }
  return this.owner_id;
});

// Method to transfer credit
carbonCreditSchema.methods.transfer = function(toUserId, amount, transactionHash, reason) {
  this.transfer_history.push({
    from: this.owner_id,
    to: toUserId,
    amount: amount,
    transaction_hash: transactionHash,
    reason: reason || 'Transfer'
  });
  this.owner_id = toUserId;
  return this.save();
};

// Method to retire credit
carbonCreditSchema.methods.retire = function(reason, retirementData = {}) {
  this.status = 'retired';
  this.retired_at = new Date();
  this.retirement_reason = reason;
  this.retirement_data = retirementData;
  return this.save();
};

// Static method to get total credits by project
carbonCreditSchema.statics.getTotalByProject = function(projectId) {
  return this.aggregate([
    { $match: { project_id: mongoose.Types.ObjectId(projectId) } },
    { $group: { _id: '$status', total: { $sum: '$amount' } } }
  ]);
};

module.exports = mongoose.model('CarbonCredit', carbonCreditSchema);
