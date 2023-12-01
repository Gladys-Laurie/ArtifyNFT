// Redis cache service for performance optimization
const redis = require('redis');
const { promisify } = require('util');

class CacheService {
  constructor() {
    this.client = redis.createClient({
      host: process.env.REDIS_HOST || 'localhost',
      port: process.env.REDIS_PORT || 6379,
      password: process.env.REDIS_PASSWORD
    });
    
    this.getAsync = promisify(this.client.get).bind(this.client);
    this.setAsync = promisify(this.client.set).bind(this.client);
    this.delAsync = promisify(this.client.del).bind(this.client);
    this.expireAsync = promisify(this.client.expire).bind(this.client);
    
    this.client.on('error', (err) => {
      console.error('Redis Client Error:', err);
    });
  }

  async get(key) {
    try {
      const value = await this.getAsync(key);
      return value ? JSON.parse(value) : null;
    } catch (error) {
      console.error('Cache get error:', error);
      return null;
    }
  }

  async set(key, value, ttl = 3600) {
    try {
      await this.setAsync(key, JSON.stringify(value));
      await this.expireAsync(key, ttl);
      return true;
    } catch (error) {
      console.error('Cache set error:', error);
      return false;
    }
  }

  async del(key) {
    try {
      await this.delAsync(key);
      return true;
    } catch (error) {
      console.error('Cache delete error:', error);
      return false;
    }
  }

  // NFT-specific cache methods
  async getNFT(nftId) {
    return await this.get(`nft:${nftId}`);
  }

  async setNFT(nftId, nftData, ttl = 1800) {
    return await this.set(`nft:${nftId}`, nftData, ttl);
  }

  async getNFTs(page, limit, filters) {
    const cacheKey = `nfts:${page}:${limit}:${JSON.stringify(filters)}`;
    return await this.get(cacheKey);
  }

  async setNFTs(page, limit, filters, nftsData, ttl = 600) {
    const cacheKey = `nfts:${page}:${limit}:${JSON.stringify(filters)}`;
    return await this.set(cacheKey, nftsData, ttl);
  }

  // User-specific cache methods
  async getUser(userId) {
    return await this.get(`user:${userId}`);
  }

  async setUser(userId, userData, ttl = 3600) {
    return await this.set(`user:${userId}`, userData, ttl);
  }

  // Auction-specific cache methods
  async getAuction(auctionId) {
    return await this.get(`auction:${auctionId}`);
  }

  async setAuction(auctionId, auctionData, ttl = 300) {
    return await this.set(`auction:${auctionId}`, auctionData, ttl);
  }

  // Search cache methods
  async getSearchResults(query, filters) {
    const cacheKey = `search:${query}:${JSON.stringify(filters)}`;
    return await this.get(cacheKey);
  }

  async setSearchResults(query, filters, results, ttl = 300) {
    const cacheKey = `search:${query}:${JSON.stringify(filters)}`;
    return await this.set(cacheKey, results, ttl);
  }

  // Invalidate cache methods
  async invalidateNFT(nftId) {
    await this.del(`nft:${nftId}`);
    // Also invalidate related caches
    await this.del(`nfts:*`);
  }

  async invalidateUser(userId) {
    await this.del(`user:${userId}`);
  }

  async invalidateAuction(auctionId) {
    await this.del(`auction:${auctionId}`);
  }

  // Clear all cache
  async clearAll() {
    try {
      await this.client.flushall();
      return true;
    } catch (error) {
      console.error('Cache clear error:', error);
      return false;
    }
  }
}

module.exports = new CacheService();
