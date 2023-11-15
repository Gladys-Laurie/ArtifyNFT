// User service for authentication and profile management
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');

class UserService {
  constructor() {
    this.users = new Map(); // In production, use database
  }

  async registerUser(userData) {
    const { email, password, username } = userData;
    
    if (this.users.has(email)) {
      throw new Error('User already exists');
    }

    const hashedPassword = await bcrypt.hash(password, 12);
    const user = {
      id: Date.now().toString(),
      email,
      username,
      password: hashedPassword,
      createdAt: new Date(),
      profile: {
        bio: '',
        avatar: '',
        socialLinks: {}
      }
    };

    this.users.set(email, user);
    return this.generateToken(user);
  }

  async loginUser(email, password) {
    const user = this.users.get(email);
    if (!user) {
      throw new Error('User not found');
    }

    const isValidPassword = await bcrypt.compare(password, user.password);
    if (!isValidPassword) {
      throw new Error('Invalid password');
    }

    return this.generateToken(user);
  }

  generateToken(user) {
    return jwt.sign(
      { userId: user.id, email: user.email },
      process.env.JWT_SECRET || 'fallback-secret',
      { expiresIn: '24h' }
    );
  }

  async getUserProfile(userId) {
    for (const user of this.users.values()) {
      if (user.id === userId) {
        return {
          id: user.id,
          email: user.email,
          username: user.username,
          profile: user.profile,
          createdAt: user.createdAt
        };
      }
    }
    throw new Error('User not found');
  }
}

module.exports = new UserService();
