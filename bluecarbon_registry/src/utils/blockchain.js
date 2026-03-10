import { ethers } from 'ethers';

// Network configurations
export const NETWORKS = {
  polygonAmoy: {
    chainId: 80002,
    chainIdHex: '0x13882',
    name: 'Polygon Amoy',
    nativeCurrency: { name: 'MATIC', symbol: 'MATIC', decimals: 18 },
    rpcUrls: ['https://rpc-amoy.polygon.technology'],
    blockExplorerUrls: ['https://www.oklink.com/amoy'],
    explorerAddress: (addr) => `https://www.oklink.com/amoy/address/${addr}`,
    explorerTx: (tx) => `https://www.oklink.com/amoy/tx/${tx}`
  },
  polygonMumbai: {
    chainId: 80001,
    chainIdHex: '0x13881',
    name: 'Polygon Mumbai',
    nativeCurrency: { name: 'MATIC', symbol: 'MATIC', decimals: 18 },
    rpcUrls: ['https://rpc-mumbai.maticvigil.com'],
    blockExplorerUrls: ['https://mumbai.polygonscan.com'],
    explorerAddress: (addr) => `https://mumbai.polygonscan.com/address/${addr}`,
    explorerTx: (tx) => `https://mumbai.polygonscan.com/tx/${tx}`
  },
  polygonMainnet: {
    chainId: 137,
    chainIdHex: '0x89',
    name: 'Polygon Mainnet',
    nativeCurrency: { name: 'MATIC', symbol: 'MATIC', decimals: 18 },
    rpcUrls: ['https://polygon-rpc.com'],
    blockExplorerUrls: ['https://polygonscan.com'],
    explorerAddress: (addr) => `https://polygonscan.com/address/${addr}`,
    explorerTx: (tx) => `https://polygonscan.com/tx/${tx}`
  }
};

// Preferred network for development
export const PREFERRED_NETWORK = NETWORKS.polygonAmoy;

// Contract ABIs
export const CARBON_CREDIT_ABI = [
  "function name() view returns (string)",
  "function symbol() view returns (string)",
  "function decimals() view returns (uint8)",
  "function totalSupply() view returns (uint256)",
  "function balanceOf(address owner) view returns (uint256)",
  "function mint(address to, uint256 amount) external",
  "function burn(uint256 amount) external",
  "function transfer(address to, uint256 amount) returns (bool)",
  "function approve(address spender, uint256 amount) returns (bool)",
  "function allowance(address owner, address spender) view returns (uint256)",
  "function pause() external",
  "function unpause() external",
  "function paused() view returns (bool)",
  "function hasRole(bytes32 role, address account) view returns (bool)",
  "function MINTER_ROLE() view returns (bytes32)",
  "function PAUSER_ROLE() view returns (bytes32)",
  "function DEFAULT_ADMIN_ROLE() view returns (bytes32)",
  "event Transfer(address indexed from, address indexed to, uint256 value)",
  "event Approval(address indexed owner, address indexed spender, uint256 value)",
  "event Paused(address account)",
  "event Unpaused(address account)"
];

export const CARBON_REGISTRY_ABI = [
  "function registerProject(string memory name, string memory description, uint256 expectedSequestration) external",
  "function verifyProject(uint256 projectId, bool approved, string memory notes) external",
  "function getProject(uint256 projectId) view returns (string memory, string memory, uint256, bool, address)",
  "function getProjectCount() view returns (uint256)",
  "function mintCarbonCredits(uint256 projectId, uint256 amount) external",
  "event ProjectRegistered(uint256 indexed projectId, address indexed owner, string name)",
  "event ProjectVerified(uint256 indexed projectId, bool approved, string notes)",
  "event CarbonCreditsMinted(uint256 indexed projectId, uint256 amount, address indexed recipient)"
];

// Contract addresses (will be updated after deployment)
export const CONTRACT_ADDRESSES = {
  polygonAmoy: {
    carbonCredit: '0x0000000000000000000000000000000000000000', // Will be updated
    carbonRegistry: '0x0000000000000000000000000000000000000000' // Will be updated
  },
  polygonMumbai: {
    carbonCredit: '0x0000000000000000000000000000000000000000',
    carbonRegistry: '0x0000000000000000000000000000000000000000'
  },
  polygonMainnet: {
    carbonCredit: '0x0000000000000000000000000000000000000000',
    carbonRegistry: '0x0000000000000000000000000000000000000000'
  }
};

// Blockchain utility functions
export class BlockchainService {
  constructor() {
    this.provider = null;
    this.signer = null;
    this.contracts = {};
    this.isConnected = false;
    this.account = null;
    this.network = null;
  }

  // Check if MetaMask is installed
  isMetaMaskInstalled() {
    return typeof window.ethereum !== 'undefined';
  }

  // Connect to MetaMask
  async connectWallet() {
    if (!this.isMetaMaskInstalled()) {
      throw new Error('MetaMask is not installed. Please install MetaMask to continue.');
    }

    try {
      // Request account access
      const accounts = await window.ethereum.request({
        method: 'eth_requestAccounts'
      });

      if (accounts.length === 0) {
        throw new Error('No accounts found. Please unlock MetaMask.');
      }

      this.account = accounts[0];
      this.provider = new ethers.BrowserProvider(window.ethereum);
      this.signer = await this.provider.getSigner();
      this.isConnected = true;

      // Get current network
      await this.getCurrentNetwork();

      // Switch to preferred network if needed
      await this.switchToPreferredNetwork();

      // Initialize contracts
      await this.initializeContracts();

      return {
        account: this.account,
        network: this.network,
        balance: await this.getBalance()
      };
    } catch (error) {
      console.error('Error connecting wallet:', error);
      throw error;
    }
  }

  // Disconnect wallet
  disconnectWallet() {
    this.provider = null;
    this.signer = null;
    this.contracts = {};
    this.isConnected = false;
    this.account = null;
    this.network = null;
  }

  // Get current network
  async getCurrentNetwork() {
    if (!this.provider) return null;

    try {
      const network = await this.provider.getNetwork();
      this.network = {
        chainId: Number(network.chainId),
        name: network.name
      };
      return this.network;
    } catch (error) {
      console.error('Error getting network:', error);
      return null;
    }
  }

  // Switch to preferred network
  async switchToPreferredNetwork() {
    if (!this.isConnected) return;

    try {
      const currentNetwork = await this.getCurrentNetwork();
      
      if (currentNetwork.chainId !== PREFERRED_NETWORK.chainId) {
        await this.addOrSwitchNetwork(PREFERRED_NETWORK);
      }
    } catch (error) {
      console.error('Error switching network:', error);
      throw error;
    }
  }

  // Add or switch to a network
  async addOrSwitchNetwork(network) {
    try {
      await window.ethereum.request({
        method: 'wallet_switchEthereumChain',
        params: [{ chainId: network.chainIdHex }]
      });
    } catch (switchError) {
      // Network doesn't exist, try to add it
      if (switchError.code === 4902) {
        try {
          await window.ethereum.request({
            method: 'wallet_addEthereumChain',
            params: [{
              chainId: network.chainIdHex,
              chainName: network.name,
              nativeCurrency: network.nativeCurrency,
              rpcUrls: network.rpcUrls,
              blockExplorerUrls: network.blockExplorerUrls
            }]
          });
        } catch (addError) {
          console.error('Error adding network:', addError);
          throw addError;
        }
      } else {
        throw switchError;
      }
    }
  }

  // Get account balance
  async getBalance() {
    if (!this.signer) return '0';

    try {
      const balance = await this.provider.getBalance(this.account);
      return ethers.formatEther(balance);
    } catch (error) {
      console.error('Error getting balance:', error);
      return '0';
    }
  }

  // Initialize contracts
  async initializeContracts() {
    if (!this.signer || !this.network) return;

    const networkKey = this.getNetworkKey();
    const addresses = CONTRACT_ADDRESSES[networkKey];

    if (addresses) {
      try {
        // Initialize Carbon Credit contract
        if (addresses.carbonCredit !== '0x0000000000000000000000000000000000000000') {
          this.contracts.carbonCredit = new ethers.Contract(
            addresses.carbonCredit,
            CARBON_CREDIT_ABI,
            this.signer
          );
        }

        // Initialize Carbon Registry contract
        if (addresses.carbonRegistry !== '0x0000000000000000000000000000000000000000') {
          this.contracts.carbonRegistry = new ethers.Contract(
            addresses.carbonRegistry,
            CARBON_REGISTRY_ABI,
            this.signer
          );
        }
      } catch (error) {
        console.error('Error initializing contracts:', error);
      }
    }
  }

  // Get network key for contract addresses
  getNetworkKey() {
    if (!this.network) return null;

    switch (this.network.chainId) {
      case 80002: return 'polygonAmoy';
      case 80001: return 'polygonMumbai';
      case 137: return 'polygonMainnet';
      default: return null;
    }
  }

  // Get contract instance
  getContract(contractName) {
    return this.contracts[contractName] || null;
  }

  // Mint carbon credits
  async mintCarbonCredits(amount, recipient = null) {
    if (!this.contracts.carbonCredit) {
      throw new Error('Carbon Credit contract not initialized');
    }

    try {
      const to = recipient || this.account;
      const tx = await this.contracts.carbonCredit.mint(to, ethers.parseEther(amount.toString()));
      const receipt = await tx.wait();
      
      return {
        transactionHash: receipt.hash,
        blockNumber: receipt.blockNumber,
        gasUsed: receipt.gasUsed.toString()
      };
    } catch (error) {
      console.error('Error minting carbon credits:', error);
      throw error;
    }
  }

  // Burn carbon credits
  async burnCarbonCredits(amount) {
    if (!this.contracts.carbonCredit) {
      throw new Error('Carbon Credit contract not initialized');
    }

    try {
      const tx = await this.contracts.carbonCredit.burn(ethers.parseEther(amount.toString()));
      const receipt = await tx.wait();
      
      return {
        transactionHash: receipt.hash,
        blockNumber: receipt.blockNumber,
        gasUsed: receipt.gasUsed.toString()
      };
    } catch (error) {
      console.error('Error burning carbon credits:', error);
      throw error;
    }
  }

  // Get carbon credit balance
  async getCarbonCreditBalance(address = null) {
    if (!this.contracts.carbonCredit) {
      throw new Error('Carbon Credit contract not initialized');
    }

    try {
      const addr = address || this.account;
      const balance = await this.contracts.carbonCredit.balanceOf(addr);
      return ethers.formatEther(balance);
    } catch (error) {
      console.error('Error getting carbon credit balance:', error);
      return '0';
    }
  }

  // Register project
  async registerProject(name, description, expectedSequestration) {
    if (!this.contracts.carbonRegistry) {
      throw new Error('Carbon Registry contract not initialized');
    }

    try {
      const tx = await this.contracts.carbonRegistry.registerProject(
        name,
        description,
        expectedSequestration
      );
      const receipt = await tx.wait();
      
      return {
        transactionHash: receipt.hash,
        blockNumber: receipt.blockNumber,
        gasUsed: receipt.gasUsed.toString()
      };
    } catch (error) {
      console.error('Error registering project:', error);
      throw error;
    }
  }

  // Listen for account changes
  onAccountsChanged(callback) {
    if (window.ethereum) {
      window.ethereum.on('accountsChanged', callback);
    }
  }

  // Listen for network changes
  onChainChanged(callback) {
    if (window.ethereum) {
      window.ethereum.on('chainChanged', callback);
    }
  }

  // Remove event listeners
  removeAllListeners() {
    if (window.ethereum) {
      window.ethereum.removeAllListeners('accountsChanged');
      window.ethereum.removeAllListeners('chainChanged');
    }
  }
}

// Create singleton instance
export const blockchainService = new BlockchainService();

// Export utility functions
export const formatAddress = (address) => {
  if (!address) return '';
  return `${address.slice(0, 6)}...${address.slice(-4)}`;
};

export const formatBalance = (balance) => {
  if (!balance) return '0.00';
  return parseFloat(balance).toFixed(4);
};

export const getExplorerUrl = (hash, type = 'tx') => {
  const network = blockchainService.network;
  if (!network) return '#';

  const networkKey = blockchainService.getNetworkKey();
  const networkConfig = NETWORKS[networkKey];
  
  if (!networkConfig) return '#';
  
  return type === 'tx' ? networkConfig.explorerTx(hash) : networkConfig.explorerAddress(hash);
};
