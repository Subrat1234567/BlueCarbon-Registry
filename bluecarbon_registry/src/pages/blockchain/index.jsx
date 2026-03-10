import React, { useState, useEffect } from 'react';
import Header from '../../components/ui/Header';
import Icon from '../../components/AppIcon';
import { CONTRACTS } from '../../contracts/contractInfo';

const BlockchainPage = () => {
  const [walletConnected, setWalletConnected] = useState(false);
  const [walletAddress, setWalletAddress] = useState('');
  const [network, setNetwork] = useState('');

  const connectWallet = async () => {
    if (typeof window.ethereum !== 'undefined') {
      try {
        const accounts = await window.ethereum.request({
          method: 'eth_requestAccounts'
        });
        setWalletAddress(accounts[0]);
        setWalletConnected(true);
        
        // Get network
        const chainId = await window.ethereum.request({ method: 'eth_chainId' });
        setNetwork(chainId);
      } catch (error) {
        console.error('Error connecting wallet:', error);
      }
    } else {
      alert('Please install MetaMask!');
    }
  };

  const disconnectWallet = () => {
    setWalletConnected(false);
    setWalletAddress('');
    setNetwork('');
  };

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <main className="container mx-auto py-8 px-4">
        <div className="flex items-center space-x-4 mb-8">
          <Icon name="Link" size={32} className="text-primary" />
          <h1 className="text-3xl font-bold text-foreground">Blockchain Integration</h1>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Wallet Connection */}
          <div className="bg-card border border-border rounded-lg p-6">
            <div className="flex items-center space-x-3 mb-6">
              <Icon name="Wallet" size={24} className="text-primary" />
              <h2 className="text-xl font-semibold text-foreground">Wallet Connection</h2>
            </div>
            
            {!walletConnected ? (
              <div className="space-y-4">
                <p className="text-muted-foreground">
                  Connect your MetaMask wallet to interact with carbon credit tokens.
                </p>
                <button
                  onClick={connectWallet}
                  className="w-full bg-primary text-primary-foreground px-4 py-2 rounded-md hover:bg-primary/90 transition-colors"
                >
                  Connect MetaMask
                </button>
              </div>
            ) : (
              <div className="space-y-4">
                <div className="bg-muted p-4 rounded-lg">
                  <p className="text-sm text-muted-foreground">Connected Address:</p>
                  <p className="font-mono text-sm break-all">{walletAddress}</p>
                </div>
                <div className="bg-muted p-4 rounded-lg">
                  <p className="text-sm text-muted-foreground">Network:</p>
                  <p className="font-mono text-sm">{network}</p>
                </div>
                <button
                  onClick={disconnectWallet}
                  className="w-full bg-destructive text-destructive-foreground px-4 py-2 rounded-md hover:bg-destructive/90 transition-colors"
                >
                  Disconnect Wallet
                </button>
              </div>
            )}
          </div>

          {/* Contract Information */}
          <div className="bg-card border border-border rounded-lg p-6">
            <div className="flex items-center space-x-3 mb-6">
              <Icon name="FileText" size={24} className="text-primary" />
              <h2 className="text-xl font-semibold text-foreground">Smart Contracts</h2>
            </div>
            
            <div className="space-y-4">
              <div className="bg-muted p-4 rounded-lg">
                <h3 className="font-semibold text-foreground mb-2">Carbon Credit Token</h3>
                <p className="text-sm text-muted-foreground mb-2">Contract Address:</p>
                <p className="font-mono text-sm break-all">{CONTRACTS.CarbonCredit.address}</p>
                <p className="text-sm text-muted-foreground mt-2">Network: {CONTRACTS.CarbonCredit.network}</p>
              </div>
              
              <div className="bg-muted p-4 rounded-lg">
                <h3 className="font-semibold text-foreground mb-2">Carbon Registry</h3>
                <p className="text-sm text-muted-foreground mb-2">Contract Address:</p>
                <p className="font-mono text-sm break-all">{CONTRACTS.CarbonRegistry.address}</p>
                <p className="text-sm text-muted-foreground mt-2">Network: {CONTRACTS.CarbonRegistry.network}</p>
              </div>
            </div>
          </div>

          {/* Token Management */}
          <div className="bg-card border border-border rounded-lg p-6">
            <div className="flex items-center space-x-3 mb-6">
              <Icon name="Coins" size={24} className="text-primary" />
              <h2 className="text-xl font-semibold text-foreground">Token Management</h2>
            </div>
            
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <button className="bg-primary text-primary-foreground px-4 py-2 rounded-md hover:bg-primary/90 transition-colors">
                  Mint Tokens
                </button>
                <button className="bg-secondary text-secondary-foreground px-4 py-2 rounded-md hover:bg-secondary/90 transition-colors">
                  Transfer
                </button>
                <button className="bg-accent text-accent-foreground px-4 py-2 rounded-md hover:bg-accent/90 transition-colors">
                  Burn Tokens
                </button>
                <button className="bg-muted text-muted-foreground px-4 py-2 rounded-md hover:bg-muted/90 transition-colors">
                  View Balance
                </button>
              </div>
            </div>
          </div>

          {/* Transaction History */}
          <div className="bg-card border border-border rounded-lg p-6">
            <div className="flex items-center space-x-3 mb-6">
              <Icon name="History" size={24} className="text-primary" />
              <h2 className="text-xl font-semibold text-foreground">Recent Transactions</h2>
            </div>
            
            <div className="space-y-3">
              <div className="bg-muted p-3 rounded-lg">
                <p className="text-sm font-medium">Mint 100 CCT</p>
                <p className="text-xs text-muted-foreground">2 hours ago</p>
              </div>
              <div className="bg-muted p-3 rounded-lg">
                <p className="text-sm font-medium">Transfer 50 CCT</p>
                <p className="text-xs text-muted-foreground">1 day ago</p>
              </div>
              <div className="bg-muted p-3 rounded-lg">
                <p className="text-sm font-medium">Burn 25 CCT</p>
                <p className="text-xs text-muted-foreground">3 days ago</p>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};

export default BlockchainPage;
