import React, { useState, useEffect } from 'react';
import Icon from '../../../components/AppIcon';
import Button from '../../../components/ui/Button';
import { blockchainService, formatAddress, formatBalance, getExplorerUrl } from '../../../utils/blockchain';

const WalletConnection = ({ onConnectionChange }) => {
  const [isConnected, setIsConnected] = useState(false);
  const [walletAddress, setWalletAddress] = useState('');
  const [balance, setBalance] = useState('0.0');
  const [network, setNetwork] = useState('');
  const [chainId, setChainId] = useState('');
  const [isConnecting, setIsConnecting] = useState(false);
  const [error, setError] = useState('');
  const [carbonCreditBalance, setCarbonCreditBalance] = useState('0.0');

  useEffect(() => {
    // Check if already connected
    checkConnection();
    
    // Set up event listeners
    blockchainService.onAccountsChanged(handleAccountsChanged);
    blockchainService.onChainChanged(handleChainChanged);

    return () => {
      blockchainService.removeAllListeners();
    };
  }, []);

  const checkConnection = async () => {
    if (blockchainService.isConnected) {
      setIsConnected(true);
      setWalletAddress(blockchainService.account);
      setNetwork(blockchainService.network?.name || '');
      setChainId(blockchainService.network?.chainId?.toString() || '');
      
      try {
        const balance = await blockchainService.getBalance();
        setBalance(formatBalance(balance));
        
        const ccBalance = await blockchainService.getCarbonCreditBalance();
        setCarbonCreditBalance(formatBalance(ccBalance));
      } catch (error) {
        console.error('Error getting balances:', error);
      }
      
      onConnectionChange(true);
    }
  };

  const handleAccountsChanged = (accounts) => {
    if (accounts.length === 0) {
      disconnectWallet();
    } else {
      setWalletAddress(accounts[0]);
      blockchainService.account = accounts[0];
      refreshBalances();
    }
  };

  const handleChainChanged = (chainId) => {
    window.location.reload(); // Reload to update network info
  };

  const refreshBalances = async () => {
    try {
      const balance = await blockchainService.getBalance();
      setBalance(formatBalance(balance));
      
      const ccBalance = await blockchainService.getCarbonCreditBalance();
      setCarbonCreditBalance(formatBalance(ccBalance));
    } catch (error) {
      console.error('Error refreshing balances:', error);
    }
  };

  const handleConnect = async () => {
    setIsConnecting(true);
    setError('');

    try {
      const result = await blockchainService.connectWallet();
      
      setIsConnected(true);
      setWalletAddress(result.account);
      setNetwork(result.network.name);
      setChainId(result.network.chainId.toString());
      setBalance(formatBalance(result.balance));
      
      // Get carbon credit balance
      const ccBalance = await blockchainService.getCarbonCreditBalance();
      setCarbonCreditBalance(formatBalance(ccBalance));
      
      onConnectionChange(true);
    } catch (error) {
      console.error('Connection error:', error);
      setError(error.message || 'Failed to connect wallet');
    } finally {
      setIsConnecting(false);
    }
  };

  const disconnectWallet = () => {
    blockchainService.disconnectWallet();
    setIsConnected(false);
    setWalletAddress('');
    setBalance('0.0');
    setNetwork('');
    setChainId('');
    setCarbonCreditBalance('0.0');
    setError('');
    onConnectionChange(false);
  };

  const copyAddress = () => {
    navigator.clipboard.writeText(walletAddress);
    // You could add a toast notification here
  };

  const openExplorer = () => {
    if (walletAddress) {
      window.open(getExplorerUrl(walletAddress, 'address'), '_blank');
    }
  };

  if (!blockchainService.isMetaMaskInstalled()) {
    return (
      <div className="bg-card rounded-lg border p-6">
        <div className="flex items-center space-x-3 mb-4">
          <Icon name="Wallet" size={24} className="text-primary" />
          <h3 className="text-lg font-semibold text-foreground">Wallet Connection</h3>
        </div>
        
        <div className="text-center py-8">
          <Icon name="AlertCircle" size={48} className="text-destructive mx-auto mb-4" />
          <h4 className="text-lg font-medium text-foreground mb-2">MetaMask Not Installed</h4>
          <p className="text-muted-foreground mb-4">
            Please install MetaMask to connect your wallet and interact with the blockchain.
          </p>
          <Button
            onClick={() => window.open('https://metamask.io/download/', '_blank')}
            className="bg-primary hover:bg-primary/90"
          >
            <Icon name="ExternalLink" size={16} className="mr-2" />
            Install MetaMask
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-card rounded-lg border p-6">
      <div className="flex items-center space-x-3 mb-4">
        <Icon name="Wallet" size={24} className="text-primary" />
        <h3 className="text-lg font-semibold text-foreground">Wallet Connection</h3>
      </div>

      {error && (
        <div className="bg-destructive/10 border border-destructive/20 rounded-lg p-3 mb-4">
          <div className="flex items-center space-x-2">
            <Icon name="AlertCircle" size={16} className="text-destructive" />
            <p className="text-sm text-destructive">{error}</p>
          </div>
        </div>
      )}

      {!isConnected ? (
        <div className="text-center py-6">
          <Icon name="Wallet" size={48} className="text-muted-foreground mx-auto mb-4" />
          <h4 className="text-lg font-medium text-foreground mb-2">Connect Your Wallet</h4>
          <p className="text-muted-foreground mb-4">
            Connect your MetaMask wallet to interact with carbon credit contracts.
          </p>
          <Button
            onClick={handleConnect}
            disabled={isConnecting}
            className="bg-primary hover:bg-primary/90"
          >
            {isConnecting ? (
              <>
                <Icon name="Loader2" size={16} className="mr-2 animate-spin" />
                Connecting...
              </>
            ) : (
              <>
                <Icon name="Wallet" size={16} className="mr-2" />
                Connect Wallet
              </>
            )}
          </Button>
        </div>
      ) : (
        <div className="space-y-4">
          {/* Connection Status */}
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <div className="w-3 h-3 bg-green-500 rounded-full"></div>
              <span className="text-sm font-medium text-foreground">Connected</span>
            </div>
            <Button
              variant="outline"
              size="sm"
              onClick={disconnectWallet}
              className="text-destructive hover:text-destructive"
            >
              Disconnect
            </Button>
          </div>

          {/* Wallet Address */}
          <div className="space-y-2">
            <label className="text-sm font-medium text-muted-foreground">Wallet Address</label>
            <div className="flex items-center space-x-2">
              <div className="flex-1 bg-muted rounded-lg px-3 py-2 font-mono text-sm">
                {formatAddress(walletAddress)}
              </div>
              <Button
                variant="outline"
                size="sm"
                onClick={copyAddress}
                className="px-2"
              >
                <Icon name="Copy" size={16} />
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={openExplorer}
                className="px-2"
              >
                <Icon name="ExternalLink" size={16} />
              </Button>
            </div>
          </div>

          {/* Network Info */}
          <div className="space-y-2">
            <label className="text-sm font-medium text-muted-foreground">Network</label>
            <div className="bg-muted rounded-lg px-3 py-2">
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium">{network}</span>
                <span className="text-xs text-muted-foreground">Chain ID: {chainId}</span>
              </div>
            </div>
          </div>

          {/* Balances */}
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <label className="text-sm font-medium text-muted-foreground">MATIC Balance</label>
              <div className="bg-muted rounded-lg px-3 py-2">
                <div className="flex items-center space-x-2">
                  <Icon name="Coins" size={16} className="text-primary" />
                  <span className="text-sm font-medium">{balance} MATIC</span>
                </div>
              </div>
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium text-muted-foreground">Carbon Credits</label>
              <div className="bg-muted rounded-lg px-3 py-2">
                <div className="flex items-center space-x-2">
                  <Icon name="Leaf" size={16} className="text-green-500" />
                  <span className="text-sm font-medium">{carbonCreditBalance} CC</span>
                </div>
              </div>
            </div>
          </div>

          {/* Refresh Button */}
          <Button
            variant="outline"
            size="sm"
            onClick={refreshBalances}
            className="w-full"
          >
            <Icon name="RefreshCw" size={16} className="mr-2" />
            Refresh Balances
          </Button>
        </div>
      )}
    </div>
  );
};

export default WalletConnection;