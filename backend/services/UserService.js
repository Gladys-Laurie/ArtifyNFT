const { NotFoundError, ValidationError, ConflictError } = require('../middleware/error');
const { generateToken } = require('../middleware/auth');

class UserService {
  constructor() {
    this.users = new Map(); // In-memory storage for demo purposes
    this.nextId = 1;
    this.follows = new Map(); // userId -> Set of followed user IDs
  }

  /**
   * Create a new user
   */
  async createUser(input) {
    try {
      const { address, username, bio, avatar } = input;

      // Validate input
      if (!address) {
        throw new ValidationError('Wallet address is required');
      }

      // Check if user already exists
      const existingUser = await this.getUserByAddress(address);
      if (existingUser) {
        throw new ConflictError('User with this address already exists');
      }

      // Check username uniqueness
      if (username) {
        const existingUsername = await this.getUserByUsername(username);
        if (existingUsername) {
          throw new ConflictError('Username already taken');
        }
      }

      const user = {
        id: this.nextId.toString(),
        address: address.toLowerCase(),
        username: username || null,
        bio: bio || null,
        avatar: avatar || null,
        verified: false,
        createdAt: new Date(),
        updatedAt: new Date()
      };

      this.users.set(user.id, user);
      this.nextId++;

      return user;
    } catch (error) {
      if (error instanceof ValidationError || error instanceof ConflictError) {
        throw error;
      }
      throw new Error(`Failed to create user: ${error.message}`);
    }
  }

  /**
   * Get user by ID
   */
  async getUserById(id) {
    const user = this.users.get(id);
    if (!user) {
      throw new NotFoundError('User');
    }
    return user;
  }

  /**
   * Get user by wallet address
   */
  async getUserByAddress(address) {
    const users = Array.from(this.users.values());
    return users.find(user => user.address.toLowerCase() === address.toLowerCase());
  }

  /**
   * Get user by username
   */
  async getUserByUsername(username) {
    const users = Array.from(this.users.values());
    return users.find(user => user.username && user.username.toLowerCase() === username.toLowerCase());
  }

  /**
   * Get users with pagination
   */
  async getUsers({ page = 1, limit = 20 }) {
    const users = Array.from(this.users.values());
    
    // Sort by creation date
    users.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

    // Paginate
    const startIndex = (page - 1) * limit;
    const endIndex = startIndex + limit;
    const paginatedUsers = users.slice(startIndex, endIndex);

    return {
      items: paginatedUsers,
      total: users.length,
      page,
      limit,
      hasNext: endIndex < users.length,
      hasPrev: page > 1
    };
  }

  /**
   * Update user profile
   */
  async updateProfile(userId, input) {
    const user = await this.getUserById(userId);
    
    // Check username uniqueness if username is being updated
    if (input.username && input.username !== user.username) {
      const existingUsername = await this.getUserByUsername(input.username);
      if (existingUsername) {
        throw new ConflictError('Username already taken');
      }
    }

    const updatedUser = {
      ...user,
      ...input,
      updatedAt: new Date()
    };

    this.users.set(userId, updatedUser);
    return updatedUser;
  }

  /**
   * Search users
   */
  async searchUsers(query) {
    const users = Array.from(this.users.values());
    const searchTerm = query.toLowerCase();

    return users.filter(user => 
      (user.username && user.username.toLowerCase().includes(searchTerm)) ||
      user.address.toLowerCase().includes(searchTerm) ||
      (user.bio && user.bio.toLowerCase().includes(searchTerm))
    );
  }

  /**
   * Follow a user
   */
  async followUser(followerId, followingId) {
    if (followerId === followingId) {
      throw new ValidationError('You cannot follow yourself');
    }

    const follower = await this.getUserById(followerId);
    const following = await this.getUserById(followingId);

    if (!follower || !following) {
      throw new NotFoundError('User');
    }

    // Initialize follows set if it doesn't exist
    if (!this.follows.has(followerId)) {
      this.follows.set(followerId, new Set());
    }

    const followerFollows = this.follows.get(followerId);
    
    if (followerFollows.has(followingId)) {
      throw new ConflictError('You are already following this user');
    }

    followerFollows.add(followingId);
    this.follows.set(followerId, followerFollows);

    return true;
  }

  /**
   * Unfollow a user
   */
  async unfollowUser(followerId, followingId) {
    const followerFollows = this.follows.get(followerId);
    
    if (!followerFollows || !followerFollows.has(followingId)) {
      throw new ValidationError('You are not following this user');
    }

    followerFollows.delete(followingId);
    this.follows.set(followerId, followerFollows);

    return true;
  }

  /**
   * Get user's followers
   */
  async getFollowers(userId) {
    const followers = [];
    
    for (const [followerId, followingSet] of this.follows.entries()) {
      if (followingSet.has(userId)) {
        const follower = await this.getUserById(followerId);
        followers.push(follower);
      }
    }

    return followers;
  }

  /**
   * Get users that a user is following
   */
  async getFollowing(userId) {
    const following = [];
    const followingSet = this.follows.get(userId);
    
    if (followingSet) {
      for (const followingId of followingSet) {
        const user = await this.getUserById(followingId);
        following.push(user);
      }
    }

    return following;
  }

  /**
   * Get user statistics
   */
  async getUserStats(userId) {
    const user = await this.getUserById(userId);
    const followers = await this.getFollowers(userId);
    const following = await this.getFollowing(userId);

    return {
      totalSales: Math.random() * 100,
      totalVolume: Math.random() * 1000,
      followers: followers.length,
      following: following.length,
      nftCount: Math.floor(Math.random() * 50),
      collectionCount: Math.floor(Math.random() * 10)
    };
  }

  /**
   * Verify user wallet signature
   */
  async verifyWalletSignature(address, signature, message) {
    // Mock implementation - in production, this would verify the signature
    // using ethers.js or web3
    try {
      // const recoveredAddress = ethers.utils.verifyMessage(message, signature);
      // return recoveredAddress.toLowerCase() === address.toLowerCase();
      return true; // Placeholder
    } catch (error) {
      console.error('Signature verification error:', error);
      return false;
    }
  }

  /**
   * Generate authentication token
   */
  async generateAuthToken(userId) {
    const user = await this.getUserById(userId);
    return generateToken(userId);
  }

  /**
   * Get user activity feed
   */
  async getUserActivity(userId, limit = 20) {
    // Mock activity data
    const activities = [
      {
        id: '1',
        type: 'NFT_CREATED',
        userId,
        nftId: '1',
        timestamp: new Date('2023-06-01'),
        description: 'Created a new NFT'
      },
      {
        id: '2',
        type: 'NFT_SOLD',
        userId,
        nftId: '1',
        timestamp: new Date('2023-06-02'),
        description: 'Sold an NFT'
      },
      {
        id: '3',
        type: 'AUCTION_CREATED',
        userId,
        auctionId: '1',
        timestamp: new Date('2023-06-03'),
        description: 'Created a new auction'
      }
    ];

    return activities.slice(0, limit);
  }

  /**
   * Get user's NFT collections
   */
  async getUserCollections(userId) {
    // Mock collection data
    return [
      {
        id: '1',
        name: 'Digital Art Collection',
        description: 'A collection of digital artworks',
        image: '/placeholder-collection.jpg',
        nftCount: 10,
        createdAt: new Date('2023-06-01')
      },
      {
        id: '2',
        name: 'Abstract Series',
        description: 'Abstract digital art pieces',
        image: '/placeholder-collection.jpg',
        nftCount: 5,
        createdAt: new Date('2023-06-02')
      }
    ];
  }

  /**
   * Get user's auction history
   */
  async getUserAuctionHistory(userId) {
    // Mock auction history
    return [
      {
        id: '1',
        nftId: '1',
        type: 'CREATED',
        status: 'ACTIVE',
        timestamp: new Date('2023-06-01')
      },
      {
        id: '2',
        nftId: '2',
        type: 'BID_PLACED',
        status: 'ACTIVE',
        timestamp: new Date('2023-06-02')
      }
    ];
  }

  /**
   * Get user's marketplace activity
   */
  async getUserMarketplaceActivity(userId) {
    // Mock marketplace activity
    return [
      {
        id: '1',
        type: 'LISTING_CREATED',
        nftId: '1',
        price: '0.5',
        timestamp: new Date('2023-06-01')
      },
      {
        id: '2',
        type: 'OFFER_RECEIVED',
        nftId: '1',
        amount: '0.4',
        timestamp: new Date('2023-06-02')
      }
    ];
  }

  /**
   * Update user verification status
   */
  async updateVerificationStatus(userId, verified) {
    const user = await this.getUserById(userId);
    
    const updatedUser = {
      ...user,
      verified,
      updatedAt: new Date()
    };

    this.users.set(userId, updatedUser);
    return updatedUser;
  }

  /**
   * Get user preferences
   */
  async getUserPreferences(userId) {
    // Mock preferences
    return {
      notifications: {
        email: true,
        push: true,
        auctionEnding: true,
        newOffers: true,
        priceChanges: false
      },
      privacy: {
        showEmail: false,
        showActivity: true,
        allowMessages: true
      },
      display: {
        theme: 'light',
        currency: 'ETH',
        language: 'en'
      }
    };
  }

  /**
   * Update user preferences
   */
  async updateUserPreferences(userId, preferences) {
    // Mock implementation
    return preferences;
  }
}

module.exports = { UserService: new UserService() };
