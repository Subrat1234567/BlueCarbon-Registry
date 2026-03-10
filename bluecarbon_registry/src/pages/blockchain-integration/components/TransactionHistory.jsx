import React, { useState, useEffect } from 'react';
import Icon from '../../../components/AppIcon';
import Button from '../../../components/ui/Button';
import { blockchainService, formatAddress, getExplorerUrl } from '../../../utils/blockchain';

const TransactionHistory = ({ isWalletConnected }) => {
  const [transactions, setTransactions] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [filter, setFilter] = useState('all');
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    if (isWalletConnected) {
      loadTransactionHistory();
    }
  }, [isWalletConnected]);

  const loadTransactionHistory = async () => {
    setIsLoading(true);
    setError('');

    try {
      // In a real implementation, you would fetch from your backend API
      // For now, we'll simulate with mock data
      const mockTransactions = [
        {
          id: '0x1234567890abcdef1234567890abcdef1234567890abcdef1234567890abcdef',
          type: 'mint',
          amount: '100.00',
          from: '0x0000000000000000000000000000000000000000',
          to: blockchainService.account,
          timestamp: Date.now() - 3600000, // 1 hour ago
          blockNumber: 12345678,
          gasUsed: '45000',
          status: 'success',
          contractAddress: blockchainService.getContract('carbonCredit')?.target || '0x0000000000000000000000000000000000000000'
        },
        {
          id: '0xabcdef1234567890abcdef1234567890abcdef1234567890abcdef1234567890',
          type: 'transfer',
          amount: '50.00',
          from: blockchainService.account,
          to: '0x742d35Cc6634C0532925a3b8D4C9db96C4b4d8b6',
          timestamp: Date.now() - 7200000, // 2 hours ago
          blockNumber: 12345675,
          gasUsed: '21000',
          status: 'success',
          contractAddress: blockchainService.getContract('carbonCredit')?.target || '0x0000000000000000000000000000000000000000'
        },
        {
          id: '0x9876543210fedcba9876543210fedcba9876543210fedcba9876543210fedcba',
          type: 'burn',
          amount: '25.00',
          from: blockchainService.account,
          to: '0x0000000000000000000000000000000000000000',
          timestamp: Date.now() - 10800000, // 3 hours ago
          blockNumber: 12345670,
          gasUsed: '35000',
          status: 'success',
          contractAddress: blockchainService.getContract('carbonCredit')?.target || '0x0000000000000000000000000000000000000000'
        }
      ];

      setTransactions(mockTransactions);
    } catch (error) {
      console.error('Error loading transaction history:', error);
      setError('Failed to load transaction history');
    } finally {
      setIsLoading(false);
    }
  };

  const getTransactionIcon = (type) => {
    switch (type) {
      case 'mint': return 'Plus';
      case 'transfer': return 'Send';
      case 'burn': return 'Flame';
      case 'approve': return 'Check';
      default: return 'ArrowRight';
    }
  };

  const getTransactionColor = (type) => {
    switch (type) {
      case 'mint': return 'text-green-500';
      case 'transfer': return 'text-blue-500';
      case 'burn': return 'text-red-500';
      case 'approve': return 'text-yellow-500';
      default: return 'text-gray-500';
    }
  };

  const getTransactionLabel = (type) => {
    switch (type) {
      case 'mint': return 'Minted';
      case 'transfer': return 'Transferred';
      case 'burn': return 'Burned';
      case 'approve': return 'Approved';
      default: return 'Transaction';
    }
  };

  const formatTimestamp = (timestamp) => {
    const date = new Date(timestamp);
    const now = new Date();
    const diff = now - date;

    if (diff < 60000) return 'Just now';
    if (diff < 3600000) return `${Math.floor(diff / 60000)}m ago`;
    if (diff < 86400000) return `${Math.floor(diff / 3600000)}h ago`;
    return date.toLocaleDateString();
  };

  const filteredTransactions = transactions.filter(tx => {
    const matchesFilter = filter === 'all' || tx.type === filter;
    const matchesSearch = searchTerm === '' || 
      tx.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
      tx.from.toLowerCase().includes(searchTerm.toLowerCase()) ||
      tx.to.toLowerCase().includes(searchTerm.toLowerCase());
    
    return matchesFilter && matchesSearch;
  });

  if (!isWalletConnected) {
    return (
      <div className="bg-card border border-border rounded-lg p-6">
        <div className="flex items-center space-x-3 mb-4">
          <Icon name="History" size={24} className="text-primary" />
          <h3 className="text-lg font-semibold text-foreground">Transaction History</h3>
        </div>
        
        <div className="text-center py-8">
          <Icon name="Wallet" size={48} className="text-muted-foreground mx-auto mb-4" />
          <h4 className="text-lg font-medium text-foreground mb-2">Wallet Required</h4>
          <p className="text-muted-foreground">
            Connect your wallet to view transaction history
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-card border border-border rounded-lg p-6">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center space-x-3">
          <Icon name="History" size={24} className="text-primary" />
          <h3 className="text-lg font-semibold text-foreground">Transaction History</h3>
        </div>
        <Button
          variant="outline"
          size="sm"
          onClick={loadTransactionHistory}
          disabled={isLoading}
        >
          {isLoading ? (
            <>
              <Icon name="Loader2" size={16} className="mr-2 animate-spin" />
              Loading...
            </>
          ) : (
            <>
              <Icon name="RefreshCw" size={16} className="mr-2" />
              Refresh
            </>
          )}
        </Button>
      </div>

      {error && (
        <div className="bg-destructive/10 border border-destructive/20 rounded-lg p-3 mb-4">
          <div className="flex items-center space-x-2">
            <Icon name="AlertCircle" size={16} className="text-destructive" />
            <p className="text-sm text-destructive">{error}</p>
          </div>
        </div>
      )}

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-4 mb-6">
        <div className="flex-1">
          <input
            type="text"
            placeholder="Search transactions..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full px-3 py-2 border border-border rounded-lg bg-background text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary"
          />
        </div>
        <div className="flex gap-2">
          {['all', 'mint', 'transfer', 'burn'].map((type) => (
            <Button
              key={type}
              variant={filter === type ? 'default' : 'outline'}
              size="sm"
              onClick={() => setFilter(type)}
              className="capitalize"
            >
              {type}
            </Button>
          ))}
        </div>
      </div>

      {/* Transaction List */}
      <div className="space-y-3">
        {isLoading ? (
          <div className="text-center py-8">
            <Icon name="Loader2" size={32} className="animate-spin mx-auto mb-4 text-primary" />
            <p className="text-muted-foreground">Loading transactions...</p>
          </div>
        ) : filteredTransactions.length === 0 ? (
          <div className="text-center py-8">
            <Icon name="Inbox" size={48} className="text-muted-foreground mx-auto mb-4" />
            <h4 className="text-lg font-medium text-foreground mb-2">No Transactions</h4>
            <p className="text-muted-foreground">
              {searchTerm || filter !== 'all' 
                ? 'No transactions match your filters'
                : 'No transactions found for this wallet'
              }
            </p>
          </div>
        ) : (
          filteredTransactions.map((tx) => (
            <div
              key={tx.id}
              className="border border-border rounded-lg p-4 hover:bg-muted/50 transition-colors"
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <div className={`p-2 rounded-full bg-muted ${getTransactionColor(tx.type)}`}>
                    <Icon name={getTransactionIcon(tx.type)} size={20} />
                  </div>
                  <div>
                    <div className="flex items-center space-x-2">
                      <span className="font-medium text-foreground">
                        {getTransactionLabel(tx.type)}
                      </span>
                      <span className="text-sm text-muted-foreground">
                        {tx.amount} CCT
                      </span>
                    </div>
                    <div className="text-sm text-muted-foreground">
                      {formatTimestamp(tx.timestamp)}
                    </div>
                  </div>
                </div>
                
                <div className="flex items-center space-x-2">
                  <div className="text-right">
                    <div className="text-sm font-mono text-foreground">
                      {formatAddress(tx.id)}
                    </div>
                    <div className="text-xs text-muted-foreground">
                      Block #{tx.blockNumber}
                    </div>
                  </div>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => window.open(getExplorerUrl(tx.id), '_blank')}
                    className="p-2"
                  >
                    <Icon name="ExternalLink" size={16} />
                  </Button>
                </div>
              </div>
              
              {/* Transaction Details */}
              <div className="mt-3 pt-3 border-t border-border">
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <span className="text-muted-foreground">From:</span>
                    <div className="font-mono text-foreground">
                      {tx.from === '0x0000000000000000000000000000000000000000' 
                        ? 'Mint Address' 
                        : formatAddress(tx.from)
                      }
                    </div>
                  </div>
                  <div>
                    <span className="text-muted-foreground">To:</span>
                    <div className="font-mono text-foreground">
                      {tx.to === '0x0000000000000000000000000000000000000000' 
                        ? 'Burn Address' 
                        : formatAddress(tx.to)
                      }
                    </div>
                  </div>
                  <div>
                    <span className="text-muted-foreground">Gas Used:</span>
                    <div className="text-foreground">{tx.gasUsed}</div>
                  </div>
                  <div>
                    <span className="text-muted-foreground">Status:</span>
                    <div className="flex items-center space-x-1">
                      <div className={`w-2 h-2 rounded-full ${
                        tx.status === 'success' ? 'bg-green-500' : 'bg-red-500'
                      }`} />
                      <span className="capitalize text-foreground">{tx.status}</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Load More Button */}
      {filteredTransactions.length > 0 && (
        <div className="mt-6 text-center">
          <Button variant="outline" size="sm">
            <Icon name="MoreHorizontal" size={16} className="mr-2" />
            Load More
          </Button>
        </div>
      )}
    </div>
  );
};

export default TransactionHistory;