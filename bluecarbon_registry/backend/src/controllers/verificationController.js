const Verification = require('../models/Verification');
const Project = require('../models/Project');
const CarbonCredit = require('../models/CarbonCredit');
const Transaction = require('../models/Transaction');
const { ethers } = require('ethers');

const getVerifications = async (req, res) => {
  try {
    const items = await Verification.find({}).sort({ createdAt: -1 });
    res.json({ success: true, data: items });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to fetch verifications' });
  }
};

const getVerificationById = async (req, res) => {
  try {
    const item = await Verification.findById(req.params.id);
    if (!item) return res.status(404).json({ success: false, message: 'Not found' });
    res.json({ success: true, data: item });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to fetch verification' });
  }
};

const assignVerification = async (req, res) => {
  try {
    const { project_id, verifier_id, priority, due_date } = req.body;
    const created = await Verification.create({ project_id, verifier_id, status: 'pending', priority: priority || 'medium', assigned_at: new Date(), due_date });
    res.status(201).json({ success: true, data: created });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to assign verification' });
  }
};

const updateVerification = async (req, res) => {
  try {
    const updates = {
      status: req.body.status,
      verification_notes: req.body.verification_notes,
      checklist_data: req.body.checklist_data,
      carbon_credits_approved: req.body.carbon_credits_approved,
      carbon_credits_rejected: req.body.carbon_credits_rejected,
      rejection_reason: req.body.rejection_reason
    };
    Object.keys(updates).forEach((k) => updates[k] === undefined && delete updates[k]);
    const updated = await Verification.findByIdAndUpdate(req.params.id, updates, { new: true });
    if (!updated) return res.status(404).json({ success: false, message: 'Not found' });
    res.json({ success: true, data: updated });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to update verification' });
  }
};

const submitVerification = async (req, res) => {
  try {
    const verificationId = req.params.id;
    const updated = await Verification.findByIdAndUpdate(verificationId, { status: 'approved', completed_at: new Date() }, { new: true });
    if (!updated) return res.status(404).json({ success: false, message: 'Not found' });

    // On approval → mint credits (ERC-20) if configured
    const amount = Number(updated.carbon_credits_approved || req.body.amount || 0);
    const contractAddress = process.env.CARBON_CREDIT_CONTRACT_ADDRESS;
    if (contractAddress && amount > 0) {
      try {
        const project = await Project.findById(updated.project_id).select('owner_id technical_specs.methodology');
        const owner = project?.owner_id;
        // Resolve recipient address
        let to = req.body.to;
        if (!to && owner) {
          const User = require('../models/User');
          const ownerDoc = await User.findById(owner).select('wallet_address');
          to = ownerDoc?.wallet_address;
        }
        if (!to) {
          // Skip minting if no recipient wallet
          return res.json({ success: true, data: updated, warning: 'Approved but no recipient wallet; mint skipped.' });
        }

        const provider = new ethers.JsonRpcProvider(process.env.POLYGON_RPC_URL || process.env.MUMBAI_RPC_URL);
        const signer = new ethers.Wallet(process.env.PRIVATE_KEY, provider);
        const abi = ["function mint(address to, uint256 amount) external"]; 
        const contract = new ethers.Contract(contractAddress, abi, signer);
        const tx = await contract.mint(to, ethers.parseEther(amount.toString()));
        await tx.wait();

        // Record transaction and carbon credit document
        await Transaction.create({
          contract_address: contractAddress,
          tx_hash: tx.hash,
          amount,
          type: 'mint',
          project_id: updated.project_id,
          network: process.env.NETWORK_NAME || 'polygon'
        });

        await CarbonCredit.create({
          project_id: updated.project_id,
          verification_id: updated._id,
          owner_id: owner || req.user.id,
          credit_id: `CC-${Date.now()}`,
          amount,
          status: 'issued',
          vintage_year: new Date().getFullYear(),
          methodology: project?.technical_specs?.methodology || 'unknown',
          blockchain: {
            transaction_hash: tx.hash,
            contract_address: contractAddress,
            network: process.env.NETWORK_NAME || 'polygon'
          }
        });

        return res.json({ success: true, data: updated, minted: { amount, to, txHash: tx.hash } });
      } catch (e) {
        return res.json({ success: true, data: updated, warning: `Approved but mint failed: ${e.message}` });
      }
    }

    res.json({ success: true, data: updated });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to submit verification' });
  }
};

const getVerificationStats = async (req, res) => {
  try {
    const [total, approved, pending, inProgress] = await Promise.all([
      Verification.countDocuments({}),
      Verification.countDocuments({ status: 'approved' }),
      Verification.countDocuments({ status: 'pending' }),
      Verification.countDocuments({ status: 'in_progress' })
    ]);
    res.json({ success: true, data: { total, approved, pending, in_progress: inProgress } });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to fetch stats' });
  }
};

const getVerifierTasks = async (req, res) => {
  try {
    const items = await Verification.find({ verifier_id: req.user.id }).sort({ createdAt: -1 });
    res.json({ success: true, data: items });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to fetch tasks' });
  }
};

module.exports = {
  getVerifications,
  getVerificationById,
  assignVerification,
  updateVerification,
  submitVerification,
  getVerificationStats,
  getVerifierTasks
};
