const { ethers } = require('ethers');
const logger = require('../utils/logger');
const { generateHash } = require('../utils/helpers');
const ContractModel = require('../models/Contract');
const TransactionModel = require('../models/Transaction');
const Project = require('../models/Project');

// Contract ABIs (simplified - in production, load from JSON files)
const CARBON_CREDIT_ABI = [
  "function mint(address to, uint256 amount) external",
  "function transfer(address to, uint256 amount) external returns (bool)",
  "function burn(uint256 amount) external",
  "function balanceOf(address account) external view returns (uint256)",
  "function totalSupply() external view returns (uint256)",
  "function pause() external",
  "function unpause() external"
];

const CARBON_REGISTRY_ABI = [
  "function createProject(string memory name, string memory description, string memory ecosystemType, string memory location, uint256 area, uint256 expectedSequestration, string memory ipfsHash) external returns (uint256)",
  "function submitProject(uint256 projectId) external",
  "function assignVerification(uint256 projectId, address verifier, string memory ipfsHash) external",
  "function updateVerification(uint256 verificationId, uint8 status, uint256 carbonCreditsApproved, uint256 carbonCreditsRejected, string memory verificationNotes, string memory ipfsHash) external",
  "function issueCarbonCredits(uint256 projectId, uint256 verificationId, address owner, uint256 amount, uint256 vintageYear, string memory ipfsHash) external",
  "function getProject(uint256 projectId) external view returns (tuple(uint256 id, address owner, string name, string description, string ecosystemType, string location, uint256 area, uint256 expectedSequestration, string ipfsHash, uint8 status, uint256 createdAt, uint256 updatedAt))",
  "function getTotalProjects() external view returns (uint256)"
];

const CARBON_CREDIT_NFT_ABI = [
  "function mintCarbonCredit(address to, uint256 projectId, uint256 verificationId, uint256 amount, uint256 vintageYear, string memory methodology, string memory location, string memory ecosystemType, string memory tokenURI) external returns (uint256)",
  "function retireCarbonCredit(uint256 tokenId, string memory reason) external",
  "function getCarbonCreditData(uint256 tokenId) external view returns (tuple(uint256 projectId, uint256 verificationId, uint256 amount, uint256 vintageYear, string methodology, string location, string ecosystemType, uint256 issuedAt, uint256 retiredAt, bool isRetired, string retirementReason))",
  "function getUserTokens(address user) external view returns (uint256[] memory)",
  "function getTotalSupply() external view returns (uint256)"
];

// Get provider and signer
const getProvider = () => {
  const rpcUrl = process.env.POLYGON_RPC_URL || process.env.MUMBAI_RPC_URL;
  if (!rpcUrl) {
    throw new Error('No RPC URL configured');
  }
  return new ethers.JsonRpcProvider(rpcUrl);
};

const getSigner = () => {
  const provider = getProvider();
  const privateKey = process.env.PRIVATE_KEY;
  if (!privateKey) {
    throw new Error('No private key configured');
  }
  return new ethers.Wallet(privateKey, provider);
};

// Deploy contract
const deployContract = async (req, res) => {
  try {
    const { contractType, name, symbol, admin } = req.body;

    const signer = getSigner();
    let contractAddress;

    switch (contractType) {
      case 'carbon-credit':
        // Deploy CarbonCredit ERC-20
        const CarbonCredit = await ethers.getContractFactory("CarbonCredit");
        const carbonCredit = await CarbonCredit.connect(signer).deploy(name, symbol, admin);
        await carbonCredit.waitForDeployment();
        contractAddress = await carbonCredit.getAddress();
        break;

      case 'carbon-registry':
        // Deploy CarbonRegistry
        const CarbonRegistry = await ethers.getContractFactory("CarbonRegistry");
        const carbonRegistry = await CarbonRegistry.connect(signer).deploy(admin);
        await carbonRegistry.waitForDeployment();
        contractAddress = await carbonRegistry.getAddress();
        break;

      case 'carbon-credit-nft':
        // Deploy CarbonCreditNFT
        const CarbonCreditNFT = await ethers.getContractFactory("CarbonCreditNFT");
        const carbonCreditNFT = await CarbonCreditNFT.connect(signer).deploy(admin);
        await carbonCreditNFT.waitForDeployment();
        contractAddress = await carbonCreditNFT.getAddress();
        break;

      default:
        return res.status(400).json({
          success: false,
          message: 'Invalid contract type'
        });
    }

    // Store contract info in MongoDB
    await ContractModel.create({
      name: name || contractType,
      address: contractAddress,
      network: process.env.NETWORK_NAME || 'unknown',
      metadata: { type: contractType, deployed_by: req.user.id }
    });

    logger.info(`Contract deployed: ${contractType} at ${contractAddress}`);

    res.json({
      success: true,
      message: 'Contract deployed successfully',
      data: {
        contractType,
        address: contractAddress,
        name: name || contractType
      }
    });
  } catch (error) {
    logger.error('Error deploying contract:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to deploy contract',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
    });
  }
};

// Get contract information
const getContractInfo = async (req, res) => {
  try {
    const contracts = await ContractModel.find({}).sort({ createdAt: -1 });

    // Get contract balances and status
    const contractInfo = await Promise.all(contracts.map(async (contract) => {
      try {
        const provider = getProvider();
        const balance = await provider.getBalance(contract.address);
        
        return {
          ...contract.toObject(),
          balance: ethers.formatEther(balance),
          is_verified: true
        };
      } catch (error) {
        return {
          ...contract.toObject(),
          balance: '0',
          is_verified: false,
          error: error.message
        };
      }
    }));

    res.json({
      success: true,
      data: contractInfo
    });
  } catch (error) {
    logger.error('Error fetching contract info:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch contract information',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
    });
  }
};

// Mint tokens
const mintTokens = async (req, res) => {
  try {
    const { to, amount, project_id } = req.body;

    const contractAddress = process.env.CARBON_CREDIT_CONTRACT_ADDRESS;
    if (!contractAddress) {
      return res.status(400).json({
        success: false,
        message: 'Carbon credit contract not deployed'
      });
    }

    const signer = getSigner();
    const contract = new ethers.Contract(contractAddress, CARBON_CREDIT_ABI, signer);

    // Mint tokens
    const tx = await contract.mint(to, ethers.parseEther(amount.toString()));
    await tx.wait();

    // Record transaction in MongoDB
    await TransactionModel.create({
      contract_address: contractAddress,
      tx_hash: tx.hash,
      amount,
      type: 'mint',
      project_id,
      from_user_id: req.user.id,
      to_user_id: null,
      network: process.env.NETWORK_NAME || 'polygon'
    });

    logger.info(`Tokens minted: ${amount} to ${to}`);

    res.json({
      success: true,
      message: 'Tokens minted successfully',
      data: {
        transactionHash: tx.hash,
        amount: amount,
        to: to
      }
    });
  } catch (error) {
    logger.error('Error minting tokens:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to mint tokens',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
    });
  }
};

// Transfer tokens
const transferTokens = async (req, res) => {
  try {
    const { to, amount } = req.body;

    const contractAddress = process.env.CARBON_CREDIT_CONTRACT_ADDRESS;
    if (!contractAddress) {
      return res.status(400).json({
        success: false,
        message: 'Carbon credit contract not deployed'
      });
    }

    const signer = getSigner();
    const contract = new ethers.Contract(contractAddress, CARBON_CREDIT_ABI, signer);

    // Transfer tokens
    const tx = await contract.transfer(to, ethers.parseEther(amount.toString()));
    await tx.wait();

    // Record transaction in MongoDB
    await TransactionModel.create({
      contract_address: contractAddress,
      tx_hash: tx.hash,
      amount,
      type: 'transfer',
      from_user_id: req.user.id,
      to_user_id: null,
      network: process.env.NETWORK_NAME || 'polygon'
    });

    logger.info(`Tokens transferred: ${amount} to ${to}`);

    res.json({
      success: true,
      message: 'Tokens transferred successfully',
      data: {
        transactionHash: tx.hash,
        amount: amount,
        to: to
      }
    });
  } catch (error) {
    logger.error('Error transferring tokens:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to transfer tokens',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
    });
  }
};

// Burn tokens
const burnTokens = async (req, res) => {
  try {
    const { amount } = req.body;

    const contractAddress = process.env.CARBON_CREDIT_CONTRACT_ADDRESS;
    if (!contractAddress) {
      return res.status(400).json({
        success: false,
        message: 'Carbon credit contract not deployed'
      });
    }

    const signer = getSigner();
    const contract = new ethers.Contract(contractAddress, CARBON_CREDIT_ABI, signer);

    // Burn tokens
    const tx = await contract.burn(ethers.parseEther(amount.toString()));
    await tx.wait();

    // Record transaction in MongoDB
    await TransactionModel.create({
      contract_address: contractAddress,
      tx_hash: tx.hash,
      amount,
      type: 'burn',
      from_user_id: req.user.id,
      network: process.env.NETWORK_NAME || 'polygon'
    });

    logger.info(`Tokens burned: ${amount}`);

    res.json({
      success: true,
      message: 'Tokens burned successfully',
      data: {
        transactionHash: tx.hash,
        amount: amount
      }
    });
  } catch (error) {
    logger.error('Error burning tokens:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to burn tokens',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
    });
  }
};

// Get token balance
const getTokenBalance = async (req, res) => {
  try {
    const { address } = req.params;

    const contractAddress = process.env.CARBON_CREDIT_CONTRACT_ADDRESS;
    if (!contractAddress) {
      return res.status(400).json({
        success: false,
        message: 'Carbon credit contract not deployed'
      });
    }

    const provider = getProvider();
    const contract = new ethers.Contract(contractAddress, CARBON_CREDIT_ABI, provider);

    const balance = await contract.balanceOf(address);
    const totalSupply = await contract.totalSupply();

    res.json({
      success: true,
      data: {
        address: address,
        balance: ethers.formatEther(balance),
        totalSupply: ethers.formatEther(totalSupply)
      }
    });
  } catch (error) {
    logger.error('Error fetching token balance:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch token balance',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
    });
  }
};

// Get transaction history
const getTransactionHistory = async (req, res) => {
  try {
    const { page = 1, limit = 10, type, address } = req.query;

    let query = TransactionModel.find();

    if (type) query = query.where({ type });
    if (address) query = query.where({ $or: [{ from_address: address }, { to_address: address }] });

    const offset = (page - 1) * limit;
    const transactions = await query.sort({ createdAt: -1 }).skip(offset).limit(parseInt(limit));
    const totalCount = await TransactionModel.countDocuments(query.getFilter());

    res.json({
      success: true,
      data: transactions,
      pagination: {
        current_page: parseInt(page),
        total_pages: Math.ceil(totalCount / limit),
        total_items: parseInt(totalCount),
        items_per_page: parseInt(limit)
      }
    });
  } catch (error) {
    logger.error('Error fetching transaction history:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch transaction history',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
    });
  }
};

// Store project hash on blockchain
const storeProjectHash = async (req, res) => {
  try {
    const { project_id, hash } = req.body;

    const contractAddress = process.env.CARBON_REGISTRY_CONTRACT_ADDRESS;
    if (!contractAddress) {
      return res.status(400).json({
        success: false,
        message: 'Carbon registry contract not deployed'
      });
    }

    // Get project details
    const project = await Project.findById(project_id).select('name description ecosystem_type location');
    if (!project) {
      return res.status(404).json({
        success: false,
        message: 'Project not found'
      });
    }

    const signer = getSigner();
    const contract = new ethers.Contract(contractAddress, CARBON_REGISTRY_ABI, signer);

    // Create project on blockchain
    const tx = await contract.createProject(
      project.name,
      project.description,
      project.ecosystem_type,
      project.location,
      project.area,
      project.expected_sequestration,
      hash
    );

    await tx.wait();

    // Update project with blockchain hash
    await Project.findByIdAndUpdate(project_id, { $set: { 'metadata.blockchain_hash': tx.hash, 'metadata.ipfs_hash': hash } });

    logger.info(`Project hash stored on blockchain: ${project_id}`);

    res.json({
      success: true,
      message: 'Project hash stored successfully',
      data: {
        transactionHash: tx.hash,
        projectId: project_id,
        ipfsHash: hash
      }
    });
  } catch (error) {
    logger.error('Error storing project hash:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to store project hash',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
    });
  }
};

// Verify project on chain
const verifyProjectOnChain = async (req, res) => {
  try {
    const { project_id, verification_id, carbon_credits_approved, verification_notes } = req.body;

    const contractAddress = process.env.CARBON_REGISTRY_CONTRACT_ADDRESS;
    if (!contractAddress) {
      return res.status(400).json({
        success: false,
        message: 'Carbon registry contract not deployed'
      });
    }

    const signer = getSigner();
    const contract = new ethers.Contract(contractAddress, CARBON_REGISTRY_ABI, signer);

    // Update verification on blockchain
    const tx = await contract.updateVerification(
      verification_id,
      2, // Approved status
      carbon_credits_approved,
      0, // No rejected credits
      verification_notes,
      generateHash(verification_notes) // Generate hash for verification notes
    );

    await tx.wait();

    // Update verification in MongoDB
    const Verification = require('../models/Verification');
    await Verification.findByIdAndUpdate(verification_id, {
      status: 'approved',
      carbon_credits_approved: carbon_credits_approved,
      verification_notes: verification_notes,
      completed_at: new Date()
    });

    logger.info(`Project verified on blockchain: ${project_id}`);

    res.json({
      success: true,
      message: 'Project verified successfully',
      data: {
        transactionHash: tx.hash,
        projectId: project_id,
        verificationId: verification_id,
        carbonCreditsApproved: carbon_credits_approved
      }
    });
  } catch (error) {
    logger.error('Error verifying project on chain:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to verify project on chain',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
    });
  }
};

module.exports = {
  deployContract,
  getContractInfo,
  mintTokens,
  transferTokens,
  burnTokens,
  getTokenBalance,
  getTransactionHistory,
  storeProjectHash,
  verifyProjectOnChain
};
