// Integration tests for ArtifyNFT platform
const request = require('supertest');
const app = require('../backend/api/server');
const { User, NFT, Auction } = require('../backend/models');

describe('ArtifyNFT Integration Tests', () => {
  let authToken;
  let testUser;
  let testNFT;

  beforeAll(async () => {
    // Create test user
    testUser = new User({
      walletAddress: '0x1234567890123456789012345678901234567890',
      username: 'testuser',
      email: 'test@example.com',
      profile: {
        bio: 'Test user',
        avatar: 'https://example.com/avatar.png'
      }
    });
    await testUser.save();

    // Login and get auth token
    const response = await request(app)
      .post('/api/auth/login')
      .send({
        email: 'test@example.com',
        password: 'testpassword'
      });
    
    authToken = response.body.token;
  });

  afterAll(async () => {
    // Cleanup test data
    await User.deleteMany({ email: 'test@example.com' });
    await NFT.deleteMany({ creator: testUser._id });
    await Auction.deleteMany({ seller: testUser._id });
  });

  describe('Authentication', () => {
    test('should register new user', async () => {
      const response = await request(app)
        .post('/api/auth/register')
        .send({
          walletAddress: '0x9876543210987654321098765432109876543210',
          username: 'newuser',
          email: 'newuser@example.com',
          password: 'password123'
        });

      expect(response.status).toBe(201);
      expect(response.body.success).toBe(true);
      expect(response.body.token).toBeDefined();
    });

    test('should login existing user', async () => {
      const response = await request(app)
        .post('/api/auth/login')
        .send({
          email: 'test@example.com',
          password: 'testpassword'
        });

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.token).toBeDefined();
    });

    test('should reject invalid credentials', async () => {
      const response = await request(app)
        .post('/api/auth/login')
        .send({
          email: 'test@example.com',
          password: 'wrongpassword'
        });

      expect(response.status).toBe(401);
      expect(response.body.success).toBe(false);
    });
  });

  describe('NFT Operations', () => {
    test('should create new NFT', async () => {
      const response = await request(app)
        .post('/api/nfts')
        .set('Authorization', `Bearer ${authToken}`)
        .send({
          name: 'Test NFT',
          description: 'A test NFT',
          image: 'https://example.com/image.png',
          attributes: [
            { trait_type: 'Color', value: 'Blue' },
            { trait_type: 'Rarity', value: 'Common' }
          ]
        });

      expect(response.status).toBe(201);
      expect(response.body.success).toBe(true);
      expect(response.body.data.name).toBe('Test NFT');
      
      testNFT = response.body.data;
    });

    test('should get NFT by ID', async () => {
      const response = await request(app)
        .get(`/api/nfts/${testNFT._id}`);

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.data.name).toBe('Test NFT');
    });

    test('should list NFTs with pagination', async () => {
      const response = await request(app)
        .get('/api/nfts?page=1&limit=10');

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.data).toBeInstanceOf(Array);
      expect(response.body.pagination).toBeDefined();
    });
  });

  describe('Auction Operations', () => {
    test('should create auction', async () => {
      const response = await request(app)
        .post('/api/auctions')
        .set('Authorization', `Bearer ${authToken}`)
        .send({
          nftId: testNFT._id,
          startingPrice: 1.0,
          startTime: new Date(Date.now() + 3600000), // 1 hour from now
          endTime: new Date(Date.now() + 86400000)   // 24 hours from now
        });

      expect(response.status).toBe(201);
      expect(response.body.success).toBe(true);
      expect(response.body.data.startingPrice).toBe(1.0);
    });

    test('should list active auctions', async () => {
      const response = await request(app)
        .get('/api/auctions?status=active');

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.data).toBeInstanceOf(Array);
    });
  });

  describe('Search and Filtering', () => {
    test('should search NFTs by name', async () => {
      const response = await request(app)
        .get('/api/nfts/search?q=Test');

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.data).toBeInstanceOf(Array);
    });

    test('should filter NFTs by category', async () => {
      const response = await request(app)
        .get('/api/nfts?category=art');

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.data).toBeInstanceOf(Array);
    });
  });
});
