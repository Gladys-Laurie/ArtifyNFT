// Custom hook for NFT operations
import { useState, useEffect, useCallback } from 'react';
import { ethers } from 'ethers';

interface UseNFTProps {
  contractAddress: string;
  tokenId?: string;
}

export const useNFT = ({ contractAddress, tokenId }: UseNFTProps) => {
  const [nft, setNft] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const fetchNFT = useCallback(async () => {
    if (!contractAddress) return;
    
    setLoading(true);
    setError(null);
    
    try {
      const provider = new ethers.providers.Web3Provider(window.ethereum);
      const contract = new ethers.Contract(
        contractAddress,
        ['function tokenURI(uint256) view returns (string)', 'function ownerOf(uint256) view returns (address)'],
        provider
      );
      
      if (tokenId) {
        const [tokenURI, owner] = await Promise.all([
          contract.tokenURI(tokenId),
          contract.ownerOf(tokenId)
        ]);
        
        const response = await fetch(tokenURI);
        const metadata = await response.json();
        
        setNft({
          tokenId,
          owner,
          metadata,
          contractAddress
        });
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [contractAddress, tokenId]);

  useEffect(() => {
    fetchNFT();
  }, [fetchNFT]);

  return { nft, loading, error, refetch: fetchNFT };
};
