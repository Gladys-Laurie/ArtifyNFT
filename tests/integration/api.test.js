const request = require('supertest');
const app = require('../../backend/api/server');

describe('API Integration Tests', () => {
  describe('Health Check', () => {
    it('should return health status', async () => {
      const response = await request(app)
        .get('/health')
        .expect(200);

      expect(response.body).toHaveProperty('status', 'OK');
      expect(response.body).toHaveProperty('timestamp');
      expect(response.body).toHaveProperty('uptime');
      expect(response.body).toHaveProperty('environment');
    });
  });

  describe('Authentication', () => {
    it('should require authentication for protected routes', async () => {
      const response = await request(app)
        .get('/api/users/me')
        .expect(401);

      expect(response.body).toHaveProperty('error');
      expect(response.body.error).toBe('Authentication required');
    });

    it('should accept valid authentication token', async () => {
      // Mock authentication middleware
      const mockToken = 'valid-token';
      
      const response = await request(app)
        .get('/api/users/me')
        .set('Authorization', `Bearer ${mockToken}`)
        .expect(200);

      expect(response.body).toBeDefined();
    });
  });

  describe('NFT Endpoints', () => {
    it('should create NFT with valid data', async () => {
      const nftData = {
        name: 'Test NFT',
        description: 'A test NFT for integration testing',
        image: 'test-image.jpg',
        attributes: [
          { trait_type: 'Color', value: 'Blue' },
          { trait_type: 'Rarity', value: 'Common' }
        ],
        royalty: 5
      };

      const response = await request(app)
        .post('/api/nfts')
        .set('Authorization', 'Bearer valid-token')
        .send(nftData)
        .expect(201);

      expect(response.body).toHaveProperty('id');
      expect(response.body.name).toBe(nftData.name);
      expect(response.body.description).toBe(nftData.description);
      expect(response.body.attributes).toEqual(nftData.attributes);
      expect(response.body.royalty).toBe(nftData.royalty);
    });

    it('should validate required fields for NFT creation', async () => {
      const invalidData = {
        description: 'NFT without name'
      };

      const response = await request(app)
        .post('/api/nfts')
        .set('Authorization', 'Bearer valid-token')
        .send(invalidData)
        .expect(400);

      expect(response.body).toHaveProperty('error');
      expect(response.body.error).toBe('VALIDATION_ERROR');
    });

    it('should get NFT by ID', async () => {
      // First create an NFT
      const nftData = {
        name: 'Test NFT',
        description: 'A test NFT',
        image: 'test-image.jpg'
      };

      const createResponse = await request(app)
        .post('/api/nfts')
        .set('Authorization', 'Bearer valid-token')
        .send(nftData)
        .expect(201);

      const nftId = createResponse.body.id;

      // Then retrieve it
      const response = await request(app)
        .get(`/api/nfts/${nftId}`)
        .expect(200);

      expect(response.body.id).toBe(nftId);
      expect(response.body.name).toBe(nftData.name);
    });

    it('should return 404 for non-existent NFT', async () => {
      const response = await request(app)
        .get('/api/nfts/non-existent-id')
        .expect(404);

      expect(response.body).toHaveProperty('error');
      expect(response.body.error).toBe('NOT_FOUND');
    });

    it('should list NFTs with pagination', async () => {
      const response = await request(app)
        .get('/api/nfts?page=1&limit=10')
        .expect(200);

      expect(response.body).toHaveProperty('items');
      expect(response.body).toHaveProperty('total');
      expect(response.body).toHaveProperty('page');
      expect(response.body).toHaveProperty('limit');
      expect(response.body).toHaveProperty('hasNext');
      expect(response.body).toHaveProperty('hasPrev');
      expect(Array.isArray(response.body.items)).toBe(true);
    });

    it('should search NFTs', async () => {
      const response = await request(app)
        .get('/api/nfts/search?q=test')
        .expect(200);

      expect(Array.isArray(response.body)).toBe(true);
    });
  });

  describe('User Endpoints', () => {
    it('should create user with wallet address', async () => {
      const userData = {
        address: '0x1234567890123456789012345678901234567890',
        username: 'testuser',
        bio: 'Test user bio'
      };

      const response = await request(app)
        .post('/api/users')
        .send(userData)
        .expect(201);

      expect(response.body).toHaveProperty('id');
      expect(response.body.address).toBe(userData.address.toLowerCase());
      expect(response.body.username).toBe(userData.username);
      expect(response.body.bio).toBe(userData.bio);
    });

    it('should validate wallet address format', async () => {
      const invalidData = {
        address: 'invalid-address',
        username: 'testuser'
      };

      const response = await request(app)
        .post('/api/users')
        .send(invalidData)
        .expect(400);

      expect(response.body).toHaveProperty('error');
    });

    it('should prevent duplicate addresses', async () => {
      const userData = {
        address: '0x1234567890123456789012345678901234567890',
        username: 'testuser1'
      };

      // Create first user
      await request(app)
        .post('/api/users')
        .send(userData)
        .expect(201);

      // Try to create second user with same address
      const duplicateData = {
        address: '0x1234567890123456789012345678901234567890',
        username: 'testuser2'
      };

      const response = await request(app)
        .post('/api/users')
        .send(duplicateData)
        .expect(409);

      expect(response.body).toHaveProperty('error');
      expect(response.body.error).toBe('CONFLICT');
    });

    it('should update user profile', async () => {
      // First create a user
      const userData = {
        address: '0x1234567890123456789012345678901234567890',
        username: 'testuser'
      };

      const createResponse = await request(app)
        .post('/api/users')
        .send(userData)
        .expect(201);

      const userId = createResponse.body.id;

      // Then update the profile
      const updateData = {
        bio: 'Updated bio',
        avatar: 'new-avatar.jpg'
      };

      const response = await request(app)
        .put(`/api/users/${userId}`)
        .set('Authorization', 'Bearer valid-token')
        .send(updateData)
        .expect(200);

      expect(response.body.bio).toBe(updateData.bio);
      expect(response.body.avatar).toBe(updateData.avatar);
    });
  });

  describe('Auction Endpoints', () => {
    it('should create auction with valid data', async () => {
      // First create an NFT
      const nftData = {
        name: 'Auction NFT',
        description: 'NFT for auction',
        image: 'auction-nft.jpg'
      };

      const nftResponse = await request(app)
        .post('/api/nfts')
        .set('Authorization', 'Bearer valid-token')
        .send(nftData)
        .expect(201);

      const nftId = nftResponse.body.id;

      // Then create auction
      const auctionData = {
        nftId,
        startPrice: 0.5,
        reservePrice: 1.0,
        duration: 24, // hours
        auctionType: 'ENGLISH'
      };

      const response = await request(app)
        .post('/api/auctions')
        .set('Authorization', 'Bearer valid-token')
        .send(auctionData)
        .expect(201);

      expect(response.body).toHaveProperty('id');
      expect(response.body.nftId).toBe(nftId);
      expect(response.body.startPrice).toBe(auctionData.startPrice);
      expect(response.body.reservePrice).toBe(auctionData.reservePrice);
      expect(response.body.auctionType).toBe(auctionData.auctionType);
      expect(response.body.status).toBe('ACTIVE');
    });

    it('should validate auction data', async () => {
      const invalidData = {
        startPrice: -0.1, // Invalid negative price
        duration: 0 // Invalid duration
      };

      const response = await request(app)
        .post('/api/auctions')
        .set('Authorization', 'Bearer valid-token')
        .send(invalidData)
        .expect(400);

      expect(response.body).toHaveProperty('error');
    });

    it('should place bid on auction', async () => {
      // Create NFT and auction first
      const nftData = {
        name: 'Bid NFT',
        description: 'NFT for bidding',
        image: 'bid-nft.jpg'
      };

      const nftResponse = await request(app)
        .post('/api/nfts')
        .set('Authorization', 'Bearer valid-token')
        .send(nftData)
        .expect(201);

      const auctionData = {
        nftId: nftResponse.body.id,
        startPrice: 0.5,
        duration: 24,
        auctionType: 'ENGLISH'
      };

      const auctionResponse = await request(app)
        .post('/api/auctions')
        .set('Authorization', 'Bearer valid-token')
        .send(auctionData)
        .expect(201);

      const auctionId = auctionResponse.body.id;

      // Place bid
      const bidData = {
        amount: 0.6
      };

      const response = await request(app)
        .post(`/api/auctions/${auctionId}/bid`)
        .set('Authorization', 'Bearer valid-token')
        .send(bidData)
        .expect(201);

      expect(response.body).toHaveProperty('id');
      expect(response.body.amount).toBe(bidData.amount);
      expect(response.body.auctionId).toBe(auctionId);
    });

    it('should list active auctions', async () => {
      const response = await request(app)
        .get('/api/auctions?status=ACTIVE')
        .expect(200);

      expect(response.body).toHaveProperty('items');
      expect(Array.isArray(response.body.items)).toBe(true);
    });
  });

  describe('Marketplace Endpoints', () => {
    it('should create listing with valid data', async () => {
      // First create an NFT
      const nftData = {
        name: 'Marketplace NFT',
        description: 'NFT for marketplace',
        image: 'marketplace-nft.jpg'
      };

      const nftResponse = await request(app)
        .post('/api/nfts')
        .set('Authorization', 'Bearer valid-token')
        .send(nftData)
        .expect(201);

      const nftId = nftResponse.body.id;

      // Create listing
      const listingData = {
        nftId,
        price: 1.5,
        currency: 'ETH',
        duration: 30 // days
      };

      const response = await request(app)
        .post('/api/marketplace/listings')
        .set('Authorization', 'Bearer valid-token')
        .send(listingData)
        .expect(201);

      expect(response.body).toHaveProperty('id');
      expect(response.body.nftId).toBe(nftId);
      expect(response.body.price).toBe(listingData.price);
      expect(response.body.currency).toBe(listingData.currency);
      expect(response.body.status).toBe('ACTIVE');
    });

    it('should buy NFT from listing', async () => {
      // Create NFT and listing first
      const nftData = {
        name: 'Buyable NFT',
        description: 'NFT for buying',
        image: 'buyable-nft.jpg'
      };

      const nftResponse = await request(app)
        .post('/api/nfts')
        .set('Authorization', 'Bearer valid-token')
        .send(nftData)
        .expect(201);

      const listingData = {
        nftId: nftResponse.body.id,
        price: 1.0,
        currency: 'ETH'
      };

      const listingResponse = await request(app)
        .post('/api/marketplace/listings')
        .set('Authorization', 'Bearer valid-token')
        .send(listingData)
        .expect(201);

      const listingId = listingResponse.body.id;

      // Buy NFT
      const response = await request(app)
        .post(`/api/marketplace/listings/${listingId}/buy`)
        .set('Authorization', 'Bearer valid-token')
        .expect(201);

      expect(response.body).toHaveProperty('id');
      expect(response.body.type).toBe('SALE');
      expect(response.body.status).toBe('CONFIRMED');
    });

    it('should create offer for NFT', async () => {
      // Create NFT first
      const nftData = {
        name: 'Offer NFT',
        description: 'NFT for offers',
        image: 'offer-nft.jpg'
      };

      const nftResponse = await request(app)
        .post('/api/nfts')
        .set('Authorization', 'Bearer valid-token')
        .send(nftData)
        .expect(201);

      const nftId = nftResponse.body.id;

      // Create offer
      const offerData = {
        nftId,
        amount: 0.8,
        quantity: 1,
        expirationTime: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000) // 7 days
      };

      const response = await request(app)
        .post('/api/marketplace/offers')
        .set('Authorization', 'Bearer valid-token')
        .send(offerData)
        .expect(201);

      expect(response.body).toHaveProperty('id');
      expect(response.body.nftId).toBe(nftId);
      expect(response.body.amount).toBe(offerData.amount);
      expect(response.body.status).toBe('ACTIVE');
    });
  });

  describe('Error Handling', () => {
    it('should handle 404 errors', async () => {
      const response = await request(app)
        .get('/api/nonexistent-endpoint')
        .expect(404);

      expect(response.body).toHaveProperty('error');
      expect(response.body.error).toBe('Route not found');
    });

    it('should handle validation errors', async () => {
      const response = await request(app)
        .post('/api/nfts')
        .set('Authorization', 'Bearer valid-token')
        .send({}) // Empty data
        .expect(400);

      expect(response.body).toHaveProperty('error');
      expect(response.body.error).toBe('VALIDATION_ERROR');
    });

    it('should handle rate limiting', async () => {
      // Make multiple requests quickly
      const promises = Array(10).fill().map(() =>
        request(app).get('/health')
      );

      const responses = await Promise.all(promises);
      
      // All should succeed for health endpoint
      responses.forEach(response => {
        expect(response.status).toBe(200);
      });
    });
  });

  describe('CORS', () => {
    it('should include CORS headers', async () => {
      const response = await request(app)
        .options('/api/nfts')
        .expect(204);

      expect(response.headers).toHaveProperty('access-control-allow-origin');
      expect(response.headers).toHaveProperty('access-control-allow-methods');
      expect(response.headers).toHaveProperty('access-control-allow-headers');
    });
  });
});
