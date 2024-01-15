const { UserService } = require('../../backend/services/UserService');
const { ValidationError, NotFoundError, ConflictError } = require('../../backend/middleware/error');

describe('UserService', () => {
  let userService;

  beforeEach(() => {
    userService = UserService;
    // Clear any existing data
    userService.users.clear();
    userService.follows.clear();
    userService.nextId = 1;
  });

  describe('createUser', () => {
    it('should create a new user with valid input', async () => {
      const input = {
        address: '0x1234567890123456789012345678901234567890',
        username: 'testuser',
        bio: 'Test user bio',
        avatar: 'avatar.jpg'
      };

      const user = await userService.createUser(input);

      expect(user).toBeDefined();
      expect(user.address).toBe(input.address.toLowerCase());
      expect(user.username).toBe(input.username);
      expect(user.bio).toBe(input.bio);
      expect(user.avatar).toBe(input.avatar);
      expect(user.verified).toBe(false);
    });

    it('should create user with only required fields', async () => {
      const input = {
        address: '0x1234567890123456789012345678901234567890'
      };

      const user = await userService.createUser(input);

      expect(user.address).toBe(input.address.toLowerCase());
      expect(user.username).toBeNull();
      expect(user.bio).toBeNull();
      expect(user.avatar).toBeNull();
    });

    it('should throw ValidationError for missing address', async () => {
      const input = {
        username: 'testuser'
      };

      await expect(userService.createUser(input))
        .rejects.toThrow(ValidationError);
    });

    it('should throw ConflictError for duplicate address', async () => {
      const input = {
        address: '0x1234567890123456789012345678901234567890',
        username: 'testuser'
      };

      await userService.createUser(input);

      await expect(userService.createUser(input))
        .rejects.toThrow(ConflictError);
    });

    it('should throw ConflictError for duplicate username', async () => {
      const input1 = {
        address: '0x1234567890123456789012345678901234567890',
        username: 'testuser'
      };

      const input2 = {
        address: '0x0987654321098765432109876543210987654321',
        username: 'testuser'
      };

      await userService.createUser(input1);

      await expect(userService.createUser(input2))
        .rejects.toThrow(ConflictError);
    });
  });

  describe('getUserById', () => {
    it('should return user for valid ID', async () => {
      const input = {
        address: '0x1234567890123456789012345678901234567890',
        username: 'testuser'
      };

      const user = await userService.createUser(input);
      const retrievedUser = await userService.getUserById(user.id);

      expect(retrievedUser).toEqual(user);
    });

    it('should throw NotFoundError for invalid ID', async () => {
      await expect(userService.getUserById('invalid-id'))
        .rejects.toThrow(NotFoundError);
    });
  });

  describe('getUserByAddress', () => {
    it('should return user for valid address', async () => {
      const input = {
        address: '0x1234567890123456789012345678901234567890',
        username: 'testuser'
      };

      const user = await userService.createUser(input);
      const retrievedUser = await userService.getUserByAddress(input.address);

      expect(retrievedUser).toEqual(user);
    });

    it('should return null for non-existent address', async () => {
      const user = await userService.getUserByAddress('0x0000000000000000000000000000000000000000');
      expect(user).toBeUndefined();
    });

    it('should be case insensitive', async () => {
      const input = {
        address: '0x1234567890123456789012345678901234567890',
        username: 'testuser'
      };

      await userService.createUser(input);
      const user = await userService.getUserByAddress(input.address.toUpperCase());

      expect(user).toBeDefined();
      expect(user.address).toBe(input.address.toLowerCase());
    });
  });

  describe('getUserByUsername', () => {
    it('should return user for valid username', async () => {
      const input = {
        address: '0x1234567890123456789012345678901234567890',
        username: 'testuser'
      };

      const user = await userService.createUser(input);
      const retrievedUser = await userService.getUserByUsername(input.username);

      expect(retrievedUser).toEqual(user);
    });

    it('should be case insensitive', async () => {
      const input = {
        address: '0x1234567890123456789012345678901234567890',
        username: 'testuser'
      };

      await userService.createUser(input);
      const user = await userService.getUserByUsername('TESTUSER');

      expect(user).toBeDefined();
      expect(user.username).toBe(input.username);
    });
  });

  describe('getUsers', () => {
    beforeEach(async () => {
      // Create test users
      await userService.createUser({
        address: '0x1111111111111111111111111111111111111111',
        username: 'user1'
      });

      await userService.createUser({
        address: '0x2222222222222222222222222222222222222222',
        username: 'user2'
      });

      await userService.createUser({
        address: '0x3333333333333333333333333333333333333333',
        username: 'user3'
      });
    });

    it('should return paginated users', async () => {
      const result = await userService.getUsers({ page: 1, limit: 2 });

      expect(result.items).toHaveLength(2);
      expect(result.total).toBe(3);
      expect(result.page).toBe(1);
      expect(result.limit).toBe(2);
      expect(result.hasNext).toBe(true);
      expect(result.hasPrev).toBe(false);
    });

    it('should sort users by creation date', async () => {
      const result = await userService.getUsers({ page: 1, limit: 3 });

      expect(result.items[0].username).toBe('user3'); // Most recent
      expect(result.items[2].username).toBe('user1'); // Oldest
    });
  });

  describe('updateProfile', () => {
    it('should update user profile', async () => {
      const input = {
        address: '0x1234567890123456789012345678901234567890',
        username: 'testuser',
        bio: 'Original bio'
      };

      const user = await userService.createUser(input);
      const updateData = { bio: 'Updated bio', avatar: 'new-avatar.jpg' };
      
      const updatedUser = await userService.updateProfile(user.id, updateData);

      expect(updatedUser.bio).toBe('Updated bio');
      expect(updatedUser.avatar).toBe('new-avatar.jpg');
      expect(updatedUser.username).toBe('testuser'); // Should remain unchanged
    });

    it('should throw ConflictError for duplicate username', async () => {
      const input1 = {
        address: '0x1111111111111111111111111111111111111111',
        username: 'user1'
      };

      const input2 = {
        address: '0x2222222222222222222222222222222222222222',
        username: 'user2'
      };

      const user1 = await userService.createUser(input1);
      const user2 = await userService.createUser(input2);

      await expect(userService.updateProfile(user2.id, { username: 'user1' }))
        .rejects.toThrow(ConflictError);
    });
  });

  describe('searchUsers', () => {
    beforeEach(async () => {
      await userService.createUser({
        address: '0x1111111111111111111111111111111111111111',
        username: 'alice',
        bio: 'Digital artist'
      });

      await userService.createUser({
        address: '0x2222222222222222222222222222222222222222',
        username: 'bob',
        bio: 'NFT collector'
      });

      await userService.createUser({
        address: '0x3333333333333333333333333333333333333333',
        username: 'charlie',
        bio: 'Blockchain developer'
      });
    });

    it('should search users by username', async () => {
      const results = await userService.searchUsers('alice');
      
      expect(results).toHaveLength(1);
      expect(results[0].username).toBe('alice');
    });

    it('should search users by bio', async () => {
      const results = await userService.searchUsers('artist');
      
      expect(results).toHaveLength(1);
      expect(results[0].username).toBe('alice');
    });

    it('should search users by address', async () => {
      const results = await userService.searchUsers('0x1111');
      
      expect(results).toHaveLength(1);
      expect(results[0].username).toBe('alice');
    });

    it('should be case insensitive', async () => {
      const results = await userService.searchUsers('ALICE');
      
      expect(results).toHaveLength(1);
      expect(results[0].username).toBe('alice');
    });
  });

  describe('followUser', () => {
    it('should follow a user successfully', async () => {
      const user1 = await userService.createUser({
        address: '0x1111111111111111111111111111111111111111',
        username: 'user1'
      });

      const user2 = await userService.createUser({
        address: '0x2222222222222222222222222222222222222222',
        username: 'user2'
      });

      const result = await userService.followUser(user1.id, user2.id);

      expect(result).toBe(true);
    });

    it('should throw ValidationError when trying to follow self', async () => {
      const user = await userService.createUser({
        address: '0x1111111111111111111111111111111111111111',
        username: 'user1'
      });

      await expect(userService.followUser(user.id, user.id))
        .rejects.toThrow(ValidationError);
    });

    it('should throw ConflictError when already following', async () => {
      const user1 = await userService.createUser({
        address: '0x1111111111111111111111111111111111111111',
        username: 'user1'
      });

      const user2 = await userService.createUser({
        address: '0x2222222222222222222222222222222222222222',
        username: 'user2'
      });

      await userService.followUser(user1.id, user2.id);

      await expect(userService.followUser(user1.id, user2.id))
        .rejects.toThrow(ConflictError);
    });
  });

  describe('unfollowUser', () => {
    it('should unfollow a user successfully', async () => {
      const user1 = await userService.createUser({
        address: '0x1111111111111111111111111111111111111111',
        username: 'user1'
      });

      const user2 = await userService.createUser({
        address: '0x2222222222222222222222222222222222222222',
        username: 'user2'
      });

      await userService.followUser(user1.id, user2.id);
      const result = await userService.unfollowUser(user1.id, user2.id);

      expect(result).toBe(true);
    });

    it('should throw ValidationError when not following', async () => {
      const user1 = await userService.createUser({
        address: '0x1111111111111111111111111111111111111111',
        username: 'user1'
      });

      const user2 = await userService.createUser({
        address: '0x2222222222222222222222222222222222222222',
        username: 'user2'
      });

      await expect(userService.unfollowUser(user1.id, user2.id))
        .rejects.toThrow(ValidationError);
    });
  });

  describe('getFollowers', () => {
    it('should return user followers', async () => {
      const user1 = await userService.createUser({
        address: '0x1111111111111111111111111111111111111111',
        username: 'user1'
      });

      const user2 = await userService.createUser({
        address: '0x2222222222222222222222222222222222222222',
        username: 'user2'
      });

      const user3 = await userService.createUser({
        address: '0x3333333333333333333333333333333333333333',
        username: 'user3'
      });

      await userService.followUser(user2.id, user1.id);
      await userService.followUser(user3.id, user1.id);

      const followers = await userService.getFollowers(user1.id);

      expect(followers).toHaveLength(2);
      expect(followers.map(f => f.username)).toContain('user2');
      expect(followers.map(f => f.username)).toContain('user3');
    });
  });

  describe('getFollowing', () => {
    it('should return users that user is following', async () => {
      const user1 = await userService.createUser({
        address: '0x1111111111111111111111111111111111111111',
        username: 'user1'
      });

      const user2 = await userService.createUser({
        address: '0x2222222222222222222222222222222222222222',
        username: 'user2'
      });

      const user3 = await userService.createUser({
        address: '0x3333333333333333333333333333333333333333',
        username: 'user3'
      });

      await userService.followUser(user1.id, user2.id);
      await userService.followUser(user1.id, user3.id);

      const following = await userService.getFollowing(user1.id);

      expect(following).toHaveLength(2);
      expect(following.map(f => f.username)).toContain('user2');
      expect(following.map(f => f.username)).toContain('user3');
    });
  });

  describe('getUserStats', () => {
    it('should return user statistics', async () => {
      const user = await userService.createUser({
        address: '0x1111111111111111111111111111111111111111',
        username: 'user1'
      });

      const stats = await userService.getUserStats(user.id);

      expect(stats).toHaveProperty('totalSales');
      expect(stats).toHaveProperty('totalVolume');
      expect(stats).toHaveProperty('followers');
      expect(stats).toHaveProperty('following');
      expect(stats).toHaveProperty('nftCount');
      expect(stats).toHaveProperty('collectionCount');
    });
  });

  describe('verifyWalletSignature', () => {
    it('should verify valid signature', async () => {
      const result = await userService.verifyWalletSignature(
        '0x1234567890123456789012345678901234567890',
        '0xsignature',
        'message'
      );

      expect(result).toBe(true);
    });
  });

  describe('generateAuthToken', () => {
    it('should generate auth token for user', async () => {
      const user = await userService.createUser({
        address: '0x1111111111111111111111111111111111111111',
        username: 'user1'
      });

      const token = await userService.generateAuthToken(user.id);

      expect(token).toBeDefined();
      expect(typeof token).toBe('string');
    });
  });
});
