import React, { createContext, useContext, useEffect, useState } from 'react';
import { ethers } from 'ethers';
import { UseWalletReturn, NetworkConfig } from '@/types';
import { NETWORKS, getNetworkByChainId } from '@/utils';
import toast from 'react-hot-toast';

interface WalletContextType extends UseWalletReturn {
  switchNetwork: (chainId: number) => Promise<void>;
  currentNetwork: NetworkConfig | null;
  isSwitching: boolean;
}

const WalletContext = createContext<WalletContextType | undefined>(undefined);

export const useWalletContext = () => {
  const context = useContext(WalletContext);
  if (!context) {
    throw new Error('useWalletContext must be used within a WalletProvider');
  }
  return context;
};

interface WalletProviderProps {
  children: React.ReactNode;
}

export const WalletProvider: React.FC<WalletProviderProps> = ({ children }) => {
  const [account, setAccount] = useState<string | null>(null);
  const [chainId, setChainId] = useState<number | null>(null);
  const [isConnected, setIsConnected] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [currentNetwork, setCurrentNetwork] = useState<NetworkConfig | null>(null);
  const [isSwitching, setIsSwitching] = useState(false);

  // Check if wallet is already connected
  useEffect(() => {
    const checkConnection = async () => {
      if (typeof window !== 'undefined' && window.ethereum) {
        try {
          const accounts = await window.ethereum.request({ method: 'eth_accounts' });
          const chainId = await window.ethereum.request({ method: 'eth_chainId' });
          
          if (accounts.length > 0) {
            setAccount(accounts[0]);
            setChainId(parseInt(chainId, 16));
            setIsConnected(true);
            setCurrentNetwork(getNetworkByChainId(parseInt(chainId, 16)));
          }
        } catch (err) {
          console.error('Error checking wallet connection:', err);
        }
      }
    };

    checkConnection();
  }, []);

  // Listen for account changes
  useEffect(() => {
    if (typeof window !== 'undefined' && window.ethereum) {
      const handleAccountsChanged = (accounts: string[]) => {
        if (accounts.length === 0) {
          setAccount(null);
          setIsConnected(false);
          setCurrentNetwork(null);
          toast.success('Wallet disconnected');
        } else {
          setAccount(accounts[0]);
          setIsConnected(true);
          toast.success('Wallet connected');
        }
      };

      const handleChainChanged = (chainId: string) => {
        const newChainId = parseInt(chainId, 16);
        setChainId(newChainId);
        setCurrentNetwork(getNetworkByChainId(newChainId));
        toast.success(`Switched to ${getNetworkByChainId(newChainId)?.name || 'Unknown Network'}`);
        // Reload page to ensure proper network handling
        window.location.reload();
      };

      window.ethereum.on('accountsChanged', handleAccountsChanged);
      window.ethereum.on('chainChanged', handleChainChanged);

      return () => {
        window.ethereum.removeListener('accountsChanged', handleAccountsChanged);
        window.ethereum.removeListener('chainChanged', handleChainChanged);
      };
    }
  }, []);

  const connect = async () => {
    if (typeof window === 'undefined' || !window.ethereum) {
      setError('MetaMask is not installed');
      toast.error('Please install MetaMask to continue');
      return;
    }

    setIsLoading(true);
    setError(null);

    try {
      // Request account access
      const accounts = await window.ethereum.request({
        method: 'eth_requestAccounts',
      });

      if (accounts.length === 0) {
        throw new Error('No accounts found');
      }

      // Get chain ID
      const chainId = await window.ethereum.request({ method: 'eth_chainId' });
      const newChainId = parseInt(chainId, 16);

      setAccount(accounts[0]);
      setChainId(newChainId);
      setIsConnected(true);
      setCurrentNetwork(getNetworkByChainId(newChainId));
      
      toast.success('Wallet connected successfully');
    } catch (err: any) {
      console.error('Error connecting wallet:', err);
      const errorMessage = err.message || 'Failed to connect wallet';
      setError(errorMessage);
      toast.error(errorMessage);
    } finally {
      setIsLoading(false);
    }
  };

  const disconnect = () => {
    setAccount(null);
    setChainId(null);
    setIsConnected(false);
    setCurrentNetwork(null);
    setError(null);
    toast.success('Wallet disconnected');
  };

  const switchNetwork = async (targetChainId: number) => {
    if (typeof window === 'undefined' || !window.ethereum) {
      throw new Error('MetaMask is not installed');
    }

    setIsSwitching(true);

    try {
      const targetNetwork = getNetworkByChainId(targetChainId);
      if (!targetNetwork) {
        throw new Error('Unsupported network');
      }

      await window.ethereum.request({
        method: 'wallet_switchEthereumChain',
        params: [{ chainId: `0x${targetChainId.toString(16)}` }],
      });

      setCurrentNetwork(targetNetwork);
      toast.success(`Switched to ${targetNetwork.name}`);
    } catch (err: any) {
      // If the network doesn't exist, add it
      if (err.code === 4902) {
        try {
          const targetNetwork = getNetworkByChainId(targetChainId);
          if (!targetNetwork) {
            throw new Error('Unsupported network');
          }

          await window.ethereum.request({
            method: 'wallet_addEthereumChain',
            params: [
              {
                chainId: `0x${targetChainId.toString(16)}`,
                chainName: targetNetwork.name,
                rpcUrls: [targetNetwork.rpcUrl],
                blockExplorerUrls: [targetNetwork.blockExplorer],
                nativeCurrency: targetNetwork.nativeCurrency,
              },
            ],
          });

          setCurrentNetwork(targetNetwork);
          toast.success(`Added and switched to ${targetNetwork.name}`);
        } catch (addErr: any) {
          const errorMessage = `Failed to add network: ${addErr.message}`;
          toast.error(errorMessage);
          throw new Error(errorMessage);
        }
      } else {
        const errorMessage = `Failed to switch network: ${err.message}`;
        toast.error(errorMessage);
        throw new Error(errorMessage);
      }
    } finally {
      setIsSwitching(false);
    }
  };

  const value: WalletContextType = {
    connect,
    disconnect,
    account,
    chainId,
    isConnected,
    isLoading,
    error,
    switchNetwork,
    currentNetwork,
    isSwitching,
  };

  return (
    <WalletContext.Provider value={value}>
      {children}
    </WalletContext.Provider>
  );
};
