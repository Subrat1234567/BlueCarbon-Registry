import React, { useState, useEffect } from 'react';
import Icon from '../../../components/AppIcon';
import Button from '../../../components/ui/Button';
import Input from '../../../components/ui/Input';
import { blockchainService, formatAddress, formatBalance, getExplorerUrl } from '../../../utils/blockchain';

const TokenManagement = ({ isWalletConnected }) => {
  const [tokenBalance, setTokenBalance] = useState('0.00');
  const [totalSupply, setTotalSupply] = useState('0.00');
  const [mintAmount, setMintAmount] = useState('');
  const [transferAddress, setTransferAddress] = useState('');
  const [transferAmount, setTransferAmount] = useState('');
  const [isMinting, setIsMinting] = useState(false);
  const [isTransferring, setIsTransferring] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [symbol, setSymbol] = useState('CCT');
  const [isPaused, setIsPaused] = useState(false);
  const [hasMinterRole, setHasMinterRole] = useState(false);
  const [hasPauserRole, setHasPauserRole] = useState(false);
  const [isPausing, setIsPausing] = useState(false);
  const [recentTransactions, setRecentTransactions] = useState([]);

  useEffect(() => {
    if (isWalletConnected) {
      loadTokenData();
    }
  }, [isWalletConnected]);

  const loadTokenData = async () => {
    try {
      setError('');
      if (!blockchainService.isConnected) return;

      const carbonCreditContract = blockchainService.getContract('carbonCredit');
      if (!carbonCreditContract) {
        setError('Carbon Credit contract not deployed');
        return;
      }

      const [balance, supply, paused, minterRole, pauserRole] = await Promise.all([
        blockchainService.getCarbonCreditBalance(),
        carbonCreditContract.totalSupply(),
        carbonCreditContract.paused(),
        carbonCreditContract.MINTER_ROLE(),
        carbonCreditContract.PAUSER_ROLE()
      ]);

      setTokenBalance(formatBalance(balance));
      setTotalSupply(formatBalance(ethers.formatEther(supply)));
      setIsPaused(paused);

      // Check roles
      const hasMinter = await carbonCreditContract.hasRole(minterRole, blockchainService.account);
      const hasPauser = await carbonCreditContract.hasRole(pauserRole, blockchainService.account);
      setHasMinterRole(hasMinter);
      setHasPauserRole(hasPauser);

    } catch (error) {
      console.error('Error loading token data:', error);
      setError(error.message || 'Failed to load token data');
    }
  };

  const handleMintTokens = async () => {
    if (!mintAmount || parseFloat(mintAmount) <= 0) {
      setError('Please enter a valid amount');
      return;
    }

    setIsMinting(true);
    setError('');
    setSuccess('');

    try {
      const result = await blockchainService.mintCarbonCredits(mintAmount);
      setSuccess(`Successfully minted ${mintAmount} carbon credits! Transaction: ${result.transactionHash}`);
      setMintAmount('');
      await loadTokenData();
    } catch (error) {
      console.error('Mint error:', error);
      setError(error.message || 'Failed to mint tokens');
    } finally {
      setIsMinting(false);
    }
  };

  const handleTransferTokens = async () => {
    if (!transferAddress || !transferAmount || parseFloat(transferAmount) <= 0) {
      setError('Please enter valid address and amount');
      return;
    }

    setIsTransferring(true);
    setError('');
    setSuccess('');

    try {
      const carbonCreditContract = blockchainService.getContract('carbonCredit');
      if (!carbonCreditContract) {
        throw new Error('Carbon Credit contract not available');
      }

      const tx = await carbonCreditContract.transfer(
        transferAddress,
        ethers.parseEther(transferAmount)
      );
      const receipt = await tx.wait();

      setSuccess(`Successfully transferred ${transferAmount} tokens! Transaction: ${receipt.hash}`);
      setTransferAddress('');
      setTransferAmount('');
      await loadTokenData();
    } catch (error) {
      console.error('Transfer error:', error);
      setError(error.message || 'Failed to transfer tokens');
    } finally {
      setIsTransferring(false);
    }
  };

  const handlePause = async () => {
    setIsPausing(true);
    setError('');
    setSuccess('');

    try {
      const carbonCreditContract = blockchainService.getContract('carbonCredit');
      if (!carbonCreditContract) {
        throw new Error('Carbon Credit contract not available');
      }

      const tx = await carbonCreditContract.pause();
      const receipt = await tx.wait();

      setSuccess(`Contract paused successfully! Transaction: ${receipt.hash}`);
      await loadTokenData();
    } catch (error) {
      console.error('Pause error:', error);
      setError(error.message || 'Failed to pause contract');
    } finally {
      setIsPausing(false);
    }
  };

  const handleUnpause = async () => {
    setIsPausing(true);
    setError('');
    setSuccess('');

    try {
      const carbonCreditContract = blockchainService.getContract('carbonCredit');
      if (!carbonCreditContract) {
        throw new Error('Carbon Credit contract not available');
      }

      const tx = await carbonCreditContract.unpause();
      const receipt = await tx.wait();

      setSuccess(`Contract unpaused successfully! Transaction: ${receipt.hash}`);
      await loadTokenData();
    } catch (error) {
      console.error('Unpause error:', error);
      setError(error.message || 'Failed to unpause contract');
    } finally {
      setIsPausing(false);
    }
  };

  const tokenStats = [
    { 
      label: 'Total Supply', 
      value: Number(totalSupply).toLocaleString('en-US', { minimumFractionDigits: 2 }), 
      unit: symbol, 
      icon: 'Coins',
      color: 'text-primary'
    },
    { 
      label: 'Your Balance', 
      value: Number(tokenBalance).toLocaleString('en-US', { minimumFractionDigits: 2 }), 
      unit: symbol, 
      icon: 'Wallet',
      color: 'text-green-500'
    },
    { 
      label: 'Status', 
      value: isPaused ? 'Paused' : 'Active', 
      unit: '', 
      icon: isPaused ? 'Pause' : 'Play',
      color: isPaused ? 'text-destructive' : 'text-success'
    },
    { 
      label: 'Network', 
      value: blockchainService.network?.name || 'Unknown', 
      unit: '', 
      icon: 'Globe',
      color: 'text-blue-500'
    }
  ];

  if (!isWalletConnected) {
    return (
      <div className="bg-card border border-border rounded-lg p-6">
        <div className="flex items-center space-x-3 mb-4">
          <Icon name="Coins" size={24} className="text-primary" />
          <h3 className="text-lg font-semibold text-foreground">Token Management</h3>
        </div>
        
        <div className="text-center py-8">
          <Icon name="Wallet" size={48} className="text-muted-foreground mx-auto mb-4" />
          <h4 className="text-lg font-medium text-foreground mb-2">Wallet Required</h4>
          <p className="text-muted-foreground">
            Connect your wallet to manage carbon credit tokens
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-card border border-border rounded-lg p-6">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center space-x-3">
          <Icon name="Coins" size={24} className="text-primary" />
          <h3 className="text-lg font-semibold text-foreground">Token Management</h3>
        </div>
        <div className="flex items-center space-x-2">
          <span className="text-sm font-medium text-foreground">{symbol}</span>
          <div className="w-6 h-6 bg-primary rounded-full flex items-center justify-center">
            <Icon name="Leaf" size={14} color="white" />
          </div>
        </div>
      </div>

      {error && (
        <div className="bg-destructive/10 border border-destructive/20 rounded-lg p-3 mb-4">
          <div className="flex items-center space-x-2">
            <Icon name="AlertCircle" size={16} className="text-destructive" />
            <p className="text-sm text-destructive">{error}</p>
          </div>
        </div>
      )}

      {success && (
        <div className="bg-green-500/10 border border-green-500/20 rounded-lg p-3 mb-4">
          <div className="flex items-center space-x-2">
            <Icon name="CheckCircle" size={16} className="text-green-500" />
            <p className="text-sm text-green-700">{success}</p>
          </div>
        </div>
      )}

      <div className="space-y-6">
        {/* Token Stats */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {tokenStats.map((stat, index) => (
            <div key={index} className="bg-muted rounded-lg p-4">
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm text-muted-foreground">{stat.label}</span>
                <Icon name={stat.icon} size={16} className={stat.color} />
              </div>
              <div className="flex items-baseline space-x-1">
                <span className="text-lg font-semibold text-foreground">{stat.value}</span>
                {stat.unit && (
                  <span className="text-sm text-muted-foreground">{stat.unit}</span>
                )}
              </div>
            </div>
          ))}
        </div>

        {/* Token Operations */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Mint Tokens */}
          <div className="border border-border rounded-lg p-4">
            <div className="flex items-center space-x-2 mb-4">
              <Icon name="Plus" size={20} className="text-success" />
              <h4 className="text-md font-medium text-foreground">Mint Tokens</h4>
            </div>
            <div className="space-y-3">
              <Input
                type="number"
                label="Amount to Mint"
                placeholder="Enter amount"
                value={mintAmount}
                onChange={(e) => setMintAmount(e.target.value)}
                min="0"
                step="0.01"
              />
              <Button
                onClick={handleMintTokens}
                disabled={!mintAmount || !hasMinterRole || isPaused || isMinting}
                className="w-full"
              >
                {isMinting ? (
                  <>
                    <Icon name="Loader2" size={16} className="mr-2 animate-spin" />
                    Minting...
                  </>
                ) : hasMinterRole ? (
                  <>
                    <Icon name="Plus" size={16} className="mr-2" />
                    Mint Tokens
                  </>
                ) : (
                  'Requires MINTER role'
                )}
              </Button>
              <p className="text-xs text-muted-foreground">
                Mint new carbon credit tokens for verified projects
              </p>
              {isPaused && <p className="text-xs text-destructive">Contract is paused</p>}
            </div>
          </div>

          {/* Transfer Tokens */}
          <div className="border border-border rounded-lg p-4">
            <div className="flex items-center space-x-2 mb-4">
              <Icon name="Send" size={20} className="text-primary" />
              <h4 className="text-md font-medium text-foreground">Transfer Tokens</h4>
            </div>
            <div className="space-y-3">
              <Input
                type="text"
                label="Recipient Address"
                placeholder="0x..."
                value={transferAddress}
                onChange={(e) => setTransferAddress(e.target.value)}
              />
              <Input
                type="number"
                label="Amount"
                placeholder="Enter amount"
                value={transferAmount}
                onChange={(e) => setTransferAmount(e.target.value)}
                min="0"
                step="0.01"
              />
              <Button
                variant="outline"
                onClick={handleTransferTokens}
                disabled={!transferAddress || !transferAmount || isPaused || isTransferring}
                className="w-full"
              >
                {isTransferring ? (
                  <>
                    <Icon name="Loader2" size={16} className="mr-2 animate-spin" />
                    Transferring...
                  </>
                ) : (
                  <>
                    <Icon name="Send" size={16} className="mr-2" />
                    Transfer Tokens
                  </>
                )}
              </Button>
              <p className="text-xs text-muted-foreground">
                Transfer tokens to another wallet address
              </p>
              {isPaused && <p className="text-xs text-destructive">Contract is paused</p>}
            </div>
          </div>
        </div>

        {/* Pause Controls */}
        {hasPauserRole && (
          <div className="border border-border rounded-lg p-4">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center space-x-2">
                <Icon name="Shield" size={18} className="text-primary" />
                <h4 className="text-md font-medium text-foreground">Contract Controls</h4>
              </div>
              <span className={`text-xs ${isPaused ? 'text-destructive' : 'text-success'}`}>
                {isPaused ? 'Paused' : 'Active'}
              </span>
            </div>
            <div className="flex gap-3">
              <Button
                variant="outline"
                onClick={handlePause}
                disabled={isPaused || isPausing}
                className="flex-1"
              >
                {isPausing ? (
                  <>
                    <Icon name="Loader2" size={16} className="mr-2 animate-spin" />
                    Pausing...
                  </>
                ) : (
                  <>
                    <Icon name="Pause" size={16} className="mr-2" />
                    Pause Contract
                  </>
                )}
              </Button>
              <Button
                variant="outline"
                onClick={handleUnpause}
                disabled={!isPaused || isPausing}
                className="flex-1"
              >
                {isPausing ? (
                  <>
                    <Icon name="Loader2" size={16} className="mr-2 animate-spin" />
                    Unpausing...
                  </>
                ) : (
                  <>
                    <Icon name="Play" size={16} className="mr-2" />
                    Unpause Contract
                  </>
                )}
              </Button>
            </div>
            <p className="text-xs text-muted-foreground mt-2">
              Pausing prevents all token transfers and minting operations
            </p>
          </div>
        )}

        {/* Contract Information */}
        <div className="border border-border rounded-lg p-4">
          <div className="flex items-center space-x-2 mb-3">
            <Icon name="FileCode" size={18} className="text-primary" />
            <h4 className="text-md font-medium text-foreground">Contract Information</h4>
          </div>
          <div className="space-y-2">
            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground">Contract Address:</span>
              <span className="font-mono">{formatAddress(blockchainService.getContract('carbonCredit')?.target || 'Not deployed')}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground">Network:</span>
              <span>{blockchainService.network?.name || 'Unknown'}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground">Your Roles:</span>
              <div className="flex space-x-2">
                {hasMinterRole && <span className="text-xs bg-green-100 text-green-800 px-2 py-1 rounded">MINTER</span>}
                {hasPauserRole && <span className="text-xs bg-blue-100 text-blue-800 px-2 py-1 rounded">PAUSER</span>}
                {!hasMinterRole && !hasPauserRole && <span className="text-xs text-muted-foreground">No special roles</span>}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TokenManagement;