const { NFTError, NotFoundError, ValidationError } = require('../middleware/error');
const { IPFSService } = require('./IPFSService');
const { BlockchainService } = require('./BlockchainService');

class NFTService {
  constructor() {
    this.nfts = new Map(); // In-memory storage for demo purposes
    this.nextId = 1;
  }

  /**
   * Create a new NFT
   */
  async createNFT(creatorId, input) {
    try {
      const { name, description, image, animationUrl, attributes, collection, royalty } = input;

      // Validate input
      if (!name || !description || !image) {
        throw new ValidationError('Name, description, and image are required');
      }

      if (royalty < 0 || royalty > 10) {
        throw new ValidationError('Royalty must be between 0 and 10 percent');
      }

      // Upload files to IPFS
      const imageHash = await IPFSService.uploadFile(image);
      const animationHash = animationUrl ? await IPFSService.uploadFile(animationUrl) : null;

      // Create metadata
      const metadata = {
        name,
        description,
        image: `ipfs://${imageHash}`,
        animation_url: animationHash ? `ipfs://${animationHash}` : undefined,
        attributes: attributes || [],
        external_url: `${process.env.FRONTEND_URL}/nft/${this.nextId}`,
        background_color: '000000'
      };

      // Upload metadata to IPFS
      const metadataHash = await IPFSService.uploadJSON(metadata);

      // Create NFT record
      const nft = {
        id: this.nextId.toString(),
        tokenId: this.nextId,
        name,
        description,
        image: `ipfs://${imageHash}`,
        animationUrl: animationHash ? `ipfs://${animationHash}` : null,
        metadata: `ipfs://${metadataHash}`,
        attributes: attributes || [],
        creatorId,
        ownerId: creatorId,
        contractAddress: process.env.NFT_CONTRACT_ADDRESS,
        tokenStandard: 'ERC-721',
        royalty: royalty || 5,
        collectionId: collection || null,
        createdAt: new Date(),
        updatedAt: new Date()
      };

      this.nfts.set(nft.id, nft);
      this.nextId++;

      // Mint NFT on blockchain
      await BlockchainService.mintNFT(nft);

      return nft;
    } catch (error) {
      if (error instanceof ValidationError || error instanceof NFTError) {
        throw error;
      }
      throw new NFTError(`Failed to create NFT: ${error.message}`);
    }
  }

  /**
   * Get NFT by ID
   */
  async getNFTById(id) {
    const nft = this.nfts.get(id);
    if (!nft) {
      throw new NotFoundError('NFT');
    }
    return nft;
  }

  /**
   * Get NFTs with pagination and filtering
   */
  async getNFTs({ page = 1, limit = 20, creator, owner, collection, sortBy = 'createdAt', sortOrder = 'desc' }) {
    let nfts = Array.from(this.nfts.values());

    // Apply filters
    if (creator) {
      nfts = nfts.filter(nft => nft.creatorId === creator);
    }
    if (owner) {
      nfts = nfts.filter(nft => nft.ownerId === owner);
    }
    if (collection) {
      nfts = nfts.filter(nft => nft.collectionId === collection);
    }

    // Sort
    nfts.sort((a, b) => {
      const aValue = a[sortBy];
      const bValue = b[sortBy];
      
      if (sortOrder === 'asc') {
        return aValue > bValue ? 1 : -1;
      } else {
        return aValue < bValue ? 1 : -1;
      }
    });

    // Paginate
    const startIndex = (page - 1) * limit;
    const endIndex = startIndex + limit;
    const paginatedNFTs = nfts.slice(startIndex, endIndex);

    return {
      items: paginatedNFTs,
      total: nfts.length,
      page,
      limit,
      hasNext: endIndex < nfts.length,
      hasPrev: page > 1
    };
  }

  /**
   * Update NFT
   */
  async updateNFT(id, input) {
    const nft = await this.getNFTById(id);
    
    const updatedNFT = {
      ...nft,
      ...input,
      updatedAt: new Date()
    };

    this.nfts.set(id, updatedNFT);
    return updatedNFT;
  }

  /**
   * Transfer NFT
   */
  async transferNFT(id, toAddress, fromId) {
    const nft = await this.getNFTById(id);
    
    if (nft.ownerId !== fromId) {
      throw new NFTError('You can only transfer NFTs you own');
    }

    // Update ownership
    const updatedNFT = {
      ...nft,
      ownerId: toAddress,
      updatedAt: new Date()
    };

    this.nfts.set(id, updatedNFT);

    // Execute blockchain transfer
    await BlockchainService.transferNFT(nft.tokenId, toAddress);

    return {
      id: Date.now().toString(),
      type: 'TRANSFER',
      fromId,
      toId: toAddress,
      nftId: id,
      txHash: `0x${Math.random().toString(16).substr(2, 64)}`,
      blockNumber: Math.floor(Math.random() * 1000000),
      timestamp: new Date(),
      status: 'CONFIRMED'
    };
  }

  /**
   * Search NFTs
   */
  async searchNFTs(query) {
    const nfts = Array.from(this.nfts.values());
    const searchTerm = query.toLowerCase();

    return nfts.filter(nft => 
      nft.name.toLowerCase().includes(searchTerm) ||
      nft.description.toLowerCase().includes(searchTerm) ||
      nft.attributes.some(attr => 
        attr.trait_type.toLowerCase().includes(searchTerm) ||
        attr.value.toLowerCase().includes(searchTerm)
      )
    );
  }

  /**
   * Get featured NFTs
   */
  async getFeaturedNFTs(limit = 10) {
    const nfts = Array.from(this.nfts.values());
    
    // Sort by creation date and return most recent
    return nfts
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
      .slice(0, limit);
  }

  /**
   * Get trending NFTs
   */
  async getTrendingNFTs(limit = 10) {
    const nfts = Array.from(this.nfts.values());
    
    // Sort by a combination of factors (views, likes, etc.)
    // For demo purposes, we'll use creation date
    return nfts
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
      .slice(0, limit);
  }

  /**
   * Get NFTs by creator
   */
  async getNFTsByCreator(creatorId) {
    const nfts = Array.from(this.nfts.values());
    return nfts.filter(nft => nft.creatorId === creatorId);
  }

  /**
   * Get NFTs by collection
   */
  async getNFTsByCollection(collectionId) {
    const nfts = Array.from(this.nfts.values());
    return nfts.filter(nft => nft.collectionId === collectionId);
  }

  /**
   * Get transactions
   */
  async getTransactions({ page = 1, limit = 20, user, nft, type }) {
    // Mock transaction data
    const transactions = [
      {
        id: '1',
        type: 'MINT',
        fromId: 'creator1',
        toId: 'creator1',
        nftId: '1',
        txHash: '0x1234567890abcdef',
        blockNumber: 1234567,
        timestamp: new Date('2023-06-01'),
        status: 'CONFIRMED'
      },
      {
        id: '2',
        type: 'TRANSFER',
        fromId: 'creator1',
        toId: 'buyer1',
        nftId: '1',
        txHash: '0xabcdef1234567890',
        blockNumber: 1234568,
        timestamp: new Date('2023-06-02'),
        status: 'CONFIRMED'
      }
    ];

    let filteredTransactions = transactions;

    if (user) {
      filteredTransactions = filteredTransactions.filter(tx => 
        tx.fromId === user || tx.toId === user
      );
    }

    if (nft) {
      filteredTransactions = filteredTransactions.filter(tx => tx.nftId === nft);
    }

    if (type) {
      filteredTransactions = filteredTransactions.filter(tx => tx.type === type);
    }

    const startIndex = (page - 1) * limit;
    const endIndex = startIndex + limit;

    return filteredTransactions.slice(startIndex, endIndex);
  }

  /**
   * Create airdrop
   */
  async createAirdrop(creatorId, input) {
    const { nftId, recipients, quantities, duration } = input;

    const nft = await this.getNFTById(nftId);
    
    if (nft.ownerId !== creatorId) {
      throw new NFTError('You can only create airdrops for NFTs you own');
    }

    if (recipients.length !== quantities.length) {
      throw new ValidationError('Recipients and quantities arrays must have the same length');
    }

    const totalQuantity = quantities.reduce((sum, qty) => sum + qty, 0);
    
    if (totalQuantity > 1000) {
      throw new ValidationError('Airdrop quantity cannot exceed 1000');
    }

    const airdrop = {
      id: Date.now().toString(),
      nftId,
      creatorId,
      recipients,
      quantities,
      totalQuantity,
      distributedQuantity: 0,
      status: 'ACTIVE',
      startTime: new Date(),
      endTime: new Date(Date.now() + duration * 24 * 60 * 60 * 1000),
      createdAt: new Date(),
      updatedAt: new Date()
    };

    return airdrop;
  }

  /**
   * Claim airdrop
   */
  async claimAirdrop(airdropId, userId) {
    // Mock implementation
    return {
      id: Date.now().toString(),
      type: 'AIRDROP',
      fromId: 'airdrop',
      toId: userId,
      nftId: '1',
      txHash: `0x${Math.random().toString(16).substr(2, 64)}`,
      blockNumber: Math.floor(Math.random() * 1000000),
      timestamp: new Date(),
      status: 'CONFIRMED'
    };
  }

  /**
   * Get NFT statistics
   */
  async getNFTStats(nftId) {
    const nft = await this.getNFTById(nftId);
    
    return {
      views: Math.floor(Math.random() * 1000),
      likes: Math.floor(Math.random() * 100),
      shares: Math.floor(Math.random() * 50),
      sales: Math.floor(Math.random() * 10),
      floorPrice: Math.random() * 5,
      totalVolume: Math.random() * 100
    };
  }

  /**
   * Validate NFT metadata
   */
  async validateMetadata(metadata) {
    const requiredFields = ['name', 'description', 'image'];
    const missingFields = requiredFields.filter(field => !metadata[field]);
    
    if (missingFields.length > 0) {
      throw new ValidationError(`Missing required fields: ${missingFields.join(', ')}`);
    }

    if (metadata.name.length > 100) {
      throw new ValidationError('Name must be less than 100 characters');
    }

    if (metadata.description.length > 1000) {
      throw new ValidationError('Description must be less than 1000 characters');
    }

    return true;
  }

  /**
   * Generate NFT metadata
   */
  async generateMetadata(nft) {
    return {
      name: nft.name,
      description: nft.description,
      image: nft.image,
      animation_url: nft.animationUrl,
      attributes: nft.attributes,
      external_url: `${process.env.FRONTEND_URL}/nft/${nft.id}`,
      background_color: '000000',
      created_by: nft.creatorId,
      created_at: nft.createdAt.toISOString()
    };
  }
}

module.exports = { NFTService: new NFTService() };
