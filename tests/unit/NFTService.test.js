const { NFTService } = require('../../backend/services/NFTService');
const { ValidationError, NotFoundError } = require('../../backend/middleware/error');

describe('NFTService', () => {
  let nftService;

  beforeEach(() => {
    nftService = NFTService;
    // Clear any existing data
    nftService.nfts.clear();
    nftService.nextId = 1;
  });

  describe('createNFT', () => {
    it('should create a new NFT with valid input', async () => {
      const input = {
        name: 'Test NFT',
        description: 'A test NFT',
        image: 'test-image.jpg',
        attributes: [
          { trait_type: 'Color', value: 'Blue' }
        ],
        royalty: 5
      };

      const creatorId = 'creator1';
      const nft = await nftService.createNFT(creatorId, input);

      expect(nft).toBeDefined();
      expect(nft.name).toBe(input.name);
      expect(nft.description).toBe(input.description);
      expect(nft.creatorId).toBe(creatorId);
      expect(nft.ownerId).toBe(creatorId);
      expect(nft.royalty).toBe(5);
      expect(nft.attributes).toEqual(input.attributes);
    });

    it('should throw ValidationError for missing required fields', async () => {
      const input = {
        description: 'A test NFT without name'
      };

      await expect(nftService.createNFT('creator1', input))
        .rejects.toThrow(ValidationError);
    });

    it('should throw ValidationError for invalid royalty', async () => {
      const input = {
        name: 'Test NFT',
        description: 'A test NFT',
        image: 'test-image.jpg',
        royalty: 15 // Invalid royalty > 10%
      };

      await expect(nftService.createNFT('creator1', input))
        .rejects.toThrow(ValidationError);
    });
  });

  describe('getNFTById', () => {
    it('should return NFT for valid ID', async () => {
      const input = {
        name: 'Test NFT',
        description: 'A test NFT',
        image: 'test-image.jpg'
      };

      const nft = await nftService.createNFT('creator1', input);
      const retrievedNFT = await nftService.getNFTById(nft.id);

      expect(retrievedNFT).toEqual(nft);
    });

    it('should throw NotFoundError for invalid ID', async () => {
      await expect(nftService.getNFTById('invalid-id'))
        .rejects.toThrow(NotFoundError);
    });
  });

  describe('getNFTs', () => {
    beforeEach(async () => {
      // Create test NFTs
      await nftService.createNFT('creator1', {
        name: 'NFT 1',
        description: 'First NFT',
        image: 'image1.jpg'
      });

      await nftService.createNFT('creator2', {
        name: 'NFT 2',
        description: 'Second NFT',
        image: 'image2.jpg'
      });

      await nftService.createNFT('creator1', {
        name: 'NFT 3',
        description: 'Third NFT',
        image: 'image3.jpg'
      });
    });

    it('should return paginated NFTs', async () => {
      const result = await nftService.getNFTs({ page: 1, limit: 2 });

      expect(result.items).toHaveLength(2);
      expect(result.total).toBe(3);
      expect(result.page).toBe(1);
      expect(result.limit).toBe(2);
      expect(result.hasNext).toBe(true);
      expect(result.hasPrev).toBe(false);
    });

    it('should filter NFTs by creator', async () => {
      const result = await nftService.getNFTs({ creator: 'creator1' });

      expect(result.items).toHaveLength(2);
      expect(result.items.every(nft => nft.creatorId === 'creator1')).toBe(true);
    });

    it('should sort NFTs by creation date', async () => {
      const result = await nftService.getNFTs({ sortBy: 'createdAt', sortOrder: 'desc' });

      expect(result.items[0].name).toBe('NFT 3'); // Most recent
      expect(result.items[2].name).toBe('NFT 1'); // Oldest
    });
  });

  describe('updateNFT', () => {
    it('should update NFT with valid input', async () => {
      const input = {
        name: 'Test NFT',
        description: 'A test NFT',
        image: 'test-image.jpg'
      };

      const nft = await nftService.createNFT('creator1', input);
      const updateData = { name: 'Updated NFT', description: 'Updated description' };
      
      const updatedNFT = await nftService.updateNFT(nft.id, updateData);

      expect(updatedNFT.name).toBe('Updated NFT');
      expect(updatedNFT.description).toBe('Updated description');
      expect(updatedNFT.image).toBe(input.image); // Should remain unchanged
    });
  });

  describe('transferNFT', () => {
    it('should transfer NFT to new owner', async () => {
      const input = {
        name: 'Test NFT',
        description: 'A test NFT',
        image: 'test-image.jpg'
      };

      const nft = await nftService.createNFT('creator1', input);
      const transaction = await nftService.transferNFT(nft.id, 'newowner', 'creator1');

      expect(transaction.type).toBe('TRANSFER');
      expect(transaction.fromId).toBe('creator1');
      expect(transaction.toId).toBe('newowner');
      expect(transaction.nftId).toBe(nft.id);
      expect(transaction.status).toBe('CONFIRMED');
    });

    it('should throw error when non-owner tries to transfer', async () => {
      const input = {
        name: 'Test NFT',
        description: 'A test NFT',
        image: 'test-image.jpg'
      };

      const nft = await nftService.createNFT('creator1', input);

      await expect(nftService.transferNFT(nft.id, 'newowner', 'otheruser'))
        .rejects.toThrow('You can only transfer NFTs you own');
    });
  });

  describe('searchNFTs', () => {
    beforeEach(async () => {
      await nftService.createNFT('creator1', {
        name: 'Blue Art',
        description: 'A blue artwork',
        image: 'blue.jpg',
        attributes: [{ trait_type: 'Color', value: 'Blue' }]
      });

      await nftService.createNFT('creator2', {
        name: 'Red Art',
        description: 'A red artwork',
        image: 'red.jpg',
        attributes: [{ trait_type: 'Color', value: 'Red' }]
      });
    });

    it('should search NFTs by name', async () => {
      const results = await nftService.searchNFTs('Blue');
      
      expect(results).toHaveLength(1);
      expect(results[0].name).toBe('Blue Art');
    });

    it('should search NFTs by description', async () => {
      const results = await nftService.searchNFTs('red artwork');
      
      expect(results).toHaveLength(1);
      expect(results[0].name).toBe('Red Art');
    });

    it('should search NFTs by attributes', async () => {
      const results = await nftService.searchNFTs('Blue');
      
      expect(results).toHaveLength(1);
      expect(results[0].attributes[0].value).toBe('Blue');
    });
  });

  describe('getFeaturedNFTs', () => {
    it('should return featured NFTs', async () => {
      await nftService.createNFT('creator1', {
        name: 'Featured NFT 1',
        description: 'First featured NFT',
        image: 'featured1.jpg'
      });

      await nftService.createNFT('creator2', {
        name: 'Featured NFT 2',
        description: 'Second featured NFT',
        image: 'featured2.jpg'
      });

      const featured = await nftService.getFeaturedNFTs(1);
      
      expect(featured).toHaveLength(1);
      expect(featured[0].name).toBe('Featured NFT 2'); // Most recent
    });
  });

  describe('createAirdrop', () => {
    it('should create airdrop with valid input', async () => {
      const nft = await nftService.createNFT('creator1', {
        name: 'Airdrop NFT',
        description: 'NFT for airdrop',
        image: 'airdrop.jpg'
      });

      const airdropInput = {
        nftId: nft.id,
        recipients: ['user1', 'user2'],
        quantities: [1, 1],
        duration: 7
      };

      const airdrop = await nftService.createAirdrop('creator1', airdropInput);

      expect(airdrop.nftId).toBe(nft.id);
      expect(airdrop.creatorId).toBe('creator1');
      expect(airdrop.recipients).toEqual(['user1', 'user2']);
      expect(airdrop.quantities).toEqual([1, 1]);
      expect(airdrop.totalQuantity).toBe(2);
      expect(airdrop.status).toBe('ACTIVE');
    });

    it('should throw error when non-owner creates airdrop', async () => {
      const nft = await nftService.createNFT('creator1', {
        name: 'Airdrop NFT',
        description: 'NFT for airdrop',
        image: 'airdrop.jpg'
      });

      const airdropInput = {
        nftId: nft.id,
        recipients: ['user1'],
        quantities: [1],
        duration: 7
      };

      await expect(nftService.createAirdrop('otheruser', airdropInput))
        .rejects.toThrow('You can only create airdrops for NFTs you own');
    });

    it('should throw error for mismatched recipients and quantities', async () => {
      const nft = await nftService.createNFT('creator1', {
        name: 'Airdrop NFT',
        description: 'NFT for airdrop',
        image: 'airdrop.jpg'
      });

      const airdropInput = {
        nftId: nft.id,
        recipients: ['user1', 'user2'],
        quantities: [1], // Mismatched length
        duration: 7
      };

      await expect(nftService.createAirdrop('creator1', airdropInput))
        .rejects.toThrow('Recipients and quantities arrays must have the same length');
    });
  });

  describe('validateMetadata', () => {
    it('should validate correct metadata', async () => {
      const metadata = {
        name: 'Test NFT',
        description: 'A test NFT',
        image: 'test-image.jpg'
      };

      const result = await nftService.validateMetadata(metadata);
      expect(result).toBe(true);
    });

    it('should throw error for missing required fields', async () => {
      const metadata = {
        name: 'Test NFT'
        // Missing description and image
      };

      await expect(nftService.validateMetadata(metadata))
        .rejects.toThrow('Missing required fields: description, image');
    });

    it('should throw error for name too long', async () => {
      const metadata = {
        name: 'A'.repeat(101), // Too long
        description: 'A test NFT',
        image: 'test-image.jpg'
      };

      await expect(nftService.validateMetadata(metadata))
        .rejects.toThrow('Name must be less than 100 characters');
    });

    it('should throw error for description too long', async () => {
      const metadata = {
        name: 'Test NFT',
        description: 'A'.repeat(1001), // Too long
        image: 'test-image.jpg'
      };

      await expect(nftService.validateMetadata(metadata))
        .rejects.toThrow('Description must be less than 1000 characters');
    });
  });
});
