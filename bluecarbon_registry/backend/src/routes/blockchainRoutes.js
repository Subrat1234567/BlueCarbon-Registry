const express = require('express');
const { body, param } = require('express-validator');
const { Types } = require('mongoose');
const {
  deployContract,
  getContractInfo,
  mintTokens,
  transferTokens,
  burnTokens,
  getTokenBalance,
  getTransactionHistory,
  storeProjectHash,
  verifyProjectOnChain
} = require('../controllers/blockchainController');
const { authenticateToken, authorizeRoles } = require('../middleware/authMiddleware');
const { validateRequest } = require('../middleware/validationMiddleware');

const router = express.Router();

// Validation rules
const mintTokensValidation = [
  body('to').isString().withMessage('Recipient address is required'),
  body('amount').isFloat({ min: 0 }).withMessage('Valid amount is required'),
  body('project_id').custom((v) => Types.ObjectId.isValid(v)).withMessage('Valid project ID is required')
];

const transferTokensValidation = [
  body('to').isString().withMessage('Recipient address is required'),
  body('amount').isFloat({ min: 0 }).withMessage('Valid amount is required')
];

const burnTokensValidation = [
  body('amount').isFloat({ min: 0 }).withMessage('Valid amount is required')
];

const storeHashValidation = [
  body('project_id').custom((v) => Types.ObjectId.isValid(v)).withMessage('Valid project ID is required'),
  body('hash').isString().withMessage('IPFS hash is required')
];

// Routes
router.post('/deploy', authenticateToken, authorizeRoles('admin'), deployContract);
router.get('/contracts', authenticateToken, getContractInfo);
router.post('/mint', authenticateToken, authorizeRoles('admin'), mintTokensValidation, validateRequest, mintTokens);
router.post('/transfer', authenticateToken, transferTokensValidation, validateRequest, transferTokens);
router.post('/burn', authenticateToken, authorizeRoles('admin'), burnTokensValidation, validateRequest, burnTokens);
router.get('/balance/:address', authenticateToken, param('address').isString(), validateRequest, getTokenBalance);
router.get('/transactions', authenticateToken, getTransactionHistory);
router.post('/store-hash', authenticateToken, storeHashValidation, validateRequest, storeProjectHash);
router.post('/verify-project', authenticateToken, authorizeRoles('verifier', 'admin'), verifyProjectOnChain);

// Buyer/retire flows
router.post('/credit/retire', authenticateToken, [
  body('token_id').optional().isString(),
  body('credit_id').optional().isString(),
  body('reason').optional().isString()
], validateRequest, async (req, res) => {
  try {
    const CarbonCredit = require('../models/CarbonCredit');
    const { token_id, credit_id, reason } = req.body;
    const credit = await CarbonCredit.findOne(credit_id ? { credit_id } : { 'blockchain.token_id': token_id });
    if (!credit) return res.status(404).json({ success: false, message: 'Credit not found' });
    try {
      if (credit.blockchain?.token_id && process.env.CARBON_CREDIT_NFT_ADDRESS) {
        const { ethers } = require('ethers');
        const provider = new ethers.JsonRpcProvider(process.env.POLYGON_RPC_URL || process.env.MUMBAI_RPC_URL);
        const signer = new ethers.Wallet(process.env.PRIVATE_KEY, provider);
        const abi = ["function retireCarbonCredit(uint256 tokenId, string reason) external"]; 
        const contract = new ethers.Contract(process.env.CARBON_CREDIT_NFT_ADDRESS, abi, signer);
        const tx = await contract.retireCarbonCredit(credit.blockchain.token_id, reason || 'retired');
        await tx.wait();
        credit.blockchain.transaction_hash = tx.hash;
      }
    } catch (_) {}
    await credit.retire(reason || 'retired', { retired_by: req.user.id });
    res.json({ success: true, data: credit });
  } catch (e) {
    res.status(500).json({ success: false, message: 'Failed to retire credit' });
  }
});

module.exports = router;
