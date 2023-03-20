// NFT metadata validation and processing
export interface NFTMetadata {
  name: string;
  description: string;
  image: string;
  attributes: Array<{
    trait_type: string;
    value: string | number;
  }>;
  external_url?: string;
  background_color?: string;
}

export const validateNFTMetadata = (metadata: NFTMetadata): boolean => {
  return !!(
    metadata.name &&
    metadata.description &&
    metadata.image &&
    Array.isArray(metadata.attributes)
  );
};

export const generateIPFSHash = async (data: string): Promise<string> => {
  // Simulate IPFS hash generation
  return 'Qm' + btoa(data).substring(0, 44);
};
