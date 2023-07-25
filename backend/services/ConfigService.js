// Configuration management service
class ConfigService {
  constructor() {
    this.config = {
      app: {
        name: process.env.APP_NAME || 'ArtifyNFT',
        version: process.env.APP_VERSION || '1.0.0',
        environment: process.env.NODE_ENV || 'development'
      },
      server: {
        port: parseInt(process.env.PORT) || 3000,
        host: process.env.HOST || 'localhost'
      },
      database: {
        url: process.env.DATABASE_URL || 'mongodb://localhost:27017/artifynft',
        options: {
          useNewUrlParser: true,
          useUnifiedTopology: true
        }
      },
      blockchain: {
        rpcUrl: process.env.RPC_URL || 'http://localhost:8545',
        chainId: parseInt(process.env.CHAIN_ID) || 1337,
        contracts: {
          artifyNFT: process.env.ARTIFYNFT_CONTRACT_ADDRESS,
          auction: process.env.AUCTION_CONTRACT_ADDRESS,
          marketplace: process.env.MARKETPLACE_CONTRACT_ADDRESS
        }
      },
      ipfs: {
        gateway: process.env.IPFS_GATEWAY || 'https://ipfs.io/ipfs/',
        apiUrl: process.env.IPFS_API_URL || 'https://api.pinata.cloud'
      },
      security: {
        jwtSecret: process.env.JWT_SECRET || 'fallback-secret',
        jwtExpiration: process.env.JWT_EXPIRATION || '24h',
        bcryptRounds: parseInt(process.env.BCRYPT_ROUNDS) || 12
      }
    };
  }

  get(key) {
    return key.split('.').reduce((obj, k) => obj && obj[k], this.config);
  }

  set(key, value) {
    const keys = key.split('.');
    const lastKey = keys.pop();
    const target = keys.reduce((obj, k) => obj[k] = obj[k] || {}, this.config);
    target[lastKey] = value;
  }

  validate() {
    const required = [
      'blockchain.contracts.artifyNFT',
      'blockchain.contracts.auction',
      'blockchain.contracts.marketplace'
    ];

    const missing = required.filter(key => !this.get(key));
    
    if (missing.length > 0) {
      throw new Error(`Missing required configuration: ${missing.join(', ')}`);
    }
  }
}

module.exports = new ConfigService();
