import React, { useEffect, useState } from 'react';
import Button from './ui/Button';
import Icon from './AppIcon';

const ConnectWallet = ({ className, onConnected }) => {
  const [isConnecting, setIsConnecting] = useState(false);
  const [address, setAddress] = useState('');
  const [chainName, setChainName] = useState('');
  const [error, setError] = useState('');

  const CHAINS = {
    polygonAmoy: {
      chainIdDecimal: 80002,
      chainIdHex: '0x13882',
      name: 'Polygon Amoy',
      nativeCurrency: { name: 'MATIC', symbol: 'MATIC', decimals: 18 },
      rpcUrls: ['https://rpc-amoy.polygon.technology'],
      blockExplorerUrls: ['https://www.oklink.com/amoy']
    },
    polygonMumbai: {
      chainIdDecimal: 80001,
      chainIdHex: '0x13881',
      name: 'Polygon Mumbai',
      nativeCurrency: { name: 'MATIC', symbol: 'MATIC', decimals: 18 },
      rpcUrls: ['https://rpc-mumbai.maticvigil.com'],
      blockExplorerUrls: ['https://mumbai.polygonscan.com']
    }
  };

  const PREFERRED_CHAIN = CHAINS.polygonAmoy;

  const ensurePreferredChain = async () => {
    const { ethereum } = window;
    if (!ethereum) throw new Error('MetaMask not found');
    try {
      await ethereum.request({
        method: 'wallet_switchEthereumChain',
        params: [{ chainId: PREFERRED_CHAIN.chainIdHex }]
      });
      setChainName(PREFERRED_CHAIN.name);
    } catch (switchError) {
      if (switchError?.code === 4902 || (switchError?.message || '').includes('Unrecognized chain ID')) {
        await ethereum.request({
          method: 'wallet_addEthereumChain',
          params: [{
            chainId: PREFERRED_CHAIN.chainIdHex,
            chainName: PREFERRED_CHAIN.name,
            nativeCurrency: PREFERRED_CHAIN.nativeCurrency,
            rpcUrls: PREFERRED_CHAIN.rpcUrls,
            blockExplorerUrls: PREFERRED_CHAIN.blockExplorerUrls
          }]
        });
        await ethereum.request({ method: 'wallet_switchEthereumChain', params: [{ chainId: PREFERRED_CHAIN.chainIdHex }] });
        setChainName(PREFERRED_CHAIN.name);
      } else {
        // fallback to Mumbai
        await ethereum.request({ method: 'wallet_switchEthereumChain', params: [{ chainId: CHAINS.polygonMumbai.chainIdHex }] });
        setChainName(CHAINS.polygonMumbai.name);
      }
    }
  };

  const connect = async () => {
    setIsConnecting(true);
    setError('');
    try {
      const { ethereum } = window;
      if (!ethereum) {
        setError('MetaMask not detected. Please install MetaMask.');
        setIsConnecting(false);
        return;
      }
      await ensurePreferredChain();
      const accounts = await ethereum.request({ method: 'eth_requestAccounts' });
      const acct = accounts?.[0] || '';
      setAddress(acct);
      onConnected?.(acct);
    } catch (e) {
      setError(e?.message || 'Failed to connect');
    } finally {
      setIsConnecting(false);
    }
  };

  const formatAddress = (addr) => {
    if (!addr) return '';
    return `${addr.slice(0, 6)}...${addr.slice(-4)}`;
  };

  useEffect(() => {
    const { ethereum } = window;
    if (!ethereum) return;
    const onAccounts = (accs) => setAddress(accs?.[0] || '');
    const onChain = (cid) => {
      const dec = parseInt(cid, 16);
      if (dec === CHAINS.polygonAmoy.chainIdDecimal) setChainName(CHAINS.polygonAmoy.name);
      else if (dec === CHAINS.polygonMumbai.chainIdDecimal) setChainName(CHAINS.polygonMumbai.name);
      else setChainName('');
    };
    ethereum.on('accountsChanged', onAccounts);
    ethereum.on('chainChanged', onChain);
    (async () => {
      try {
        const accs = await ethereum.request({ method: 'eth_accounts' });
        onAccounts(accs);
        const cid = await ethereum.request({ method: 'eth_chainId' });
        onChain(cid);
      } catch (_) {}
    })();
    return () => {
      ethereum.removeListener?.('accountsChanged', onAccounts);
      ethereum.removeListener?.('chainChanged', onChain);
    };
  }, []);

  return (
    <div className={className}>
      {!address ? (
        <Button variant="default" onClick={connect} loading={isConnecting} iconName="Link" iconPosition="left">
          {isConnecting ? 'Connecting…' : 'Connect Wallet'}
        </Button>
      ) : (
        <Button variant="outline" onClick={() => navigator.clipboard?.writeText(address)} iconName="Wallet" iconPosition="left">
          {formatAddress(address)}{chainName ? ` • ${chainName}` : ''}
        </Button>
      )}
      {error && (
        <div className="mt-2 text-xs text-destructive flex items-center gap-1">
          <Icon name="AlertTriangle" size={14} />
          <span>{error}</span>
        </div>
      )}
    </div>
  );
};

export default ConnectWallet;





