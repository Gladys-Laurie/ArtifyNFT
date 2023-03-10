import { useState, useEffect, useCallback } from 'react';
import { ethers } from 'ethers';
import { UseWalletReturn, NetworkConfig } from '@/types';
import { NETWORKS, getNetworkByChainId } from '@/utils';

declare global {
  interface Window {
    ethereum?: any;
  }
}

export const useWallet = (): UseWalletReturn => {
  const [account, setAccount] = useState<string | null>(null);
  const [chainId, setChainId] = useState<number | null>(null);
  const [isConnected, setIsConnected] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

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
        } else {
          setAccount(accounts[0]);
          setIsConnected(true);
        }
      };

      const handleChainChanged = (chainId: string) => {
        setChainId(parseInt(chainId, 16));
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

  const connect = useCallback(async () => {
    if (typeof window === 'undefined' || !window.ethereum) {
      setError('MetaMask is not installed');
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

      setAccount(accounts[0]);
      setChainId(parseInt(chainId, 16));
      setIsConnected(true);
    } catch (err: any) {
      console.error('Error connecting wallet:', err);
      setError(err.message || 'Failed to connect wallet');
    } finally {
      setIsLoading(false);
    }
  }, []);

  const disconnect = useCallback(() => {
    setAccount(null);
    setChainId(null);
    setIsConnected(false);
    setError(null);
  }, []);

  return {
    connect,
    disconnect,
    account,
    chainId,
    isConnected,
    isLoading,
    error,
  };
};

// Hook for switching networks
export const useNetwork = () => {
  const [currentNetwork, setCurrentNetwork] = useState<NetworkConfig | null>(null);
  const [isSwitching, setIsSwitching] = useState(false);

  const switchNetwork = useCallback(async (targetChainId: number) => {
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
        } catch (addErr: any) {
          throw new Error(`Failed to add network: ${addErr.message}`);
        }
      } else {
        throw new Error(`Failed to switch network: ${err.message}`);
      }
    } finally {
      setIsSwitching(false);
    }
  }, []);

  return {
    currentNetwork,
    switchNetwork,
    isSwitching,
  };
};

// Hook for contract interactions
export const useContract = (address: string, abi: any[]) => {
  const [contract, setContract] = useState<ethers.Contract | null>(null);
  const [signer, setSigner] = useState<ethers.Signer | null>(null);
  const [provider, setProvider] = useState<ethers.providers.Provider | null>(null);

  useEffect(() => {
    const initializeContract = async () => {
      if (typeof window !== 'undefined' && window.ethereum) {
        try {
          const provider = new ethers.providers.Web3Provider(window.ethereum);
          const signer = provider.getSigner();
          
          const contractInstance = new ethers.Contract(address, abi, signer);
          
          setProvider(provider);
          setSigner(signer);
          setContract(contractInstance);
        } catch (err) {
          console.error('Error initializing contract:', err);
        }
      }
    };

    initializeContract();
  }, [address, abi]);

  return {
    contract,
    signer,
    provider,
  };
};

// Hook for transaction handling
export const useTransaction = () => {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const sendTransaction = useCallback(async (
    contract: ethers.Contract,
    method: string,
    args: any[] = [],
    overrides: any = {}
  ) => {
    setIsLoading(true);
    setError(null);

    try {
      const tx = await contract[method](...args, overrides);
      const receipt = await tx.wait();
      return receipt;
    } catch (err: any) {
      const errorMessage = err.message || 'Transaction failed';
      setError(errorMessage);
      throw new Error(errorMessage);
    } finally {
      setIsLoading(false);
    }
  }, []);

  const estimateGas = useCallback(async (
    contract: ethers.Contract,
    method: string,
    args: any[] = [],
    overrides: any = {}
  ) => {
    try {
      const gasEstimate = await contract.estimateGas[method](...args, overrides);
      return gasEstimate;
    } catch (err: any) {
      throw new Error(`Gas estimation failed: ${err.message}`);
    }
  }, []);

  return {
    sendTransaction,
    estimateGas,
    isLoading,
    error,
  };
};
