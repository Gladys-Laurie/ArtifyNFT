# ArtifyNFT - Decentralized NFT Platform

A comprehensive decentralized platform for artists and creators to easily mint, auction, and trade NFTs. Built with modern web technologies and blockchain integration.

## 🌟 Features

### Core Functionality
- **NFT Creation**: Mint ERC-721 and ERC-1155 tokens with rich metadata
- **Auction System**: Support for English, Dutch, and Sealed Bid auctions
- **Marketplace**: Fixed-price listings and offer-based trading
- **Airdrops**: Batch distribution of NFTs to multiple recipients
- **Collections**: Organize NFTs into curated collections

### User Experience
- **Wallet Integration**: MetaMask and WalletConnect support
- **Responsive Design**: Mobile-first approach with Tailwind CSS
- **Real-time Updates**: Live auction tracking and bid notifications
- **Advanced Search**: Filter and sort NFTs by various criteria
- **Social Features**: Follow creators, like NFTs, and share collections

### Technical Features
- **IPFS Storage**: Decentralized file storage for metadata and media
- **Smart Contracts**: Audited Solidity contracts for security
- **GraphQL API**: Efficient data fetching and real-time subscriptions
- **Rate Limiting**: Protection against spam and abuse
- **Comprehensive Testing**: Unit and integration test coverage

## 🚀 Quick Start

### Prerequisites
- Node.js 16+ and npm 8+
- Git
- MetaMask wallet
- IPFS node (optional, uses public gateway by default)

### Installation

1. **Clone the repository**
   ```bash
   git clone https://github.com/Gladys-Laurie/ArtifyNFT.git
   cd ArtifyNFT
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Set up environment variables**
   ```bash
   cp .env.example .env
   # Edit .env with your configuration
   ```

4. **Start the development server**
   ```bash
   npm run dev
   ```

5. **Open your browser**
   Navigate to `http://localhost:3000`

## 🏗️ Architecture

### Frontend
- **Next.js 13**: React framework with App Router
- **TypeScript**: Type-safe development
- **Tailwind CSS**: Utility-first styling
- **Ethers.js**: Ethereum blockchain interaction
- **React Hook Form**: Form management
- **Framer Motion**: Smooth animations

### Backend
- **Express.js**: RESTful API server
- **Apollo GraphQL**: GraphQL server and client
- **JWT Authentication**: Secure user sessions
- **Redis**: Caching and rate limiting
- **IPFS**: Decentralized storage
- **MongoDB**: Database (optional, uses in-memory for demo)

### Smart Contracts
- **Solidity 0.8.19**: Smart contract language
- **Hardhat**: Development environment
- **OpenZeppelin**: Security-tested contracts
- **Ethers.js**: Contract interaction

## 📁 Project Structure

```
ArtifyNFT/
├── frontend/                 # Next.js frontend application
│   ├── components/          # Reusable React components
│   ├── pages/               # Next.js pages and API routes
│   ├── hooks/               # Custom React hooks
│   ├── types/               # TypeScript type definitions
│   ├── utils/               # Utility functions
│   └── styles/              # Global styles and Tailwind config
├── backend/                 # Express.js backend application
│   ├── api/                 # REST API routes
│   ├── graphql/             # GraphQL schema and resolvers
│   ├── services/            # Business logic services
│   ├── middleware/          # Express middleware
│   └── utils/               # Backend utilities
├── contracts/               # Smart contracts
│   ├── contracts/          # Solidity contracts
│   ├── scripts/            # Deployment scripts
│   └── test/               # Contract tests
├── tests/                   # Test suites
│   ├── unit/               # Unit tests
│   └── integration/        # Integration tests
└── docs/                    # Documentation
```

## 🔧 Configuration

### Environment Variables

Create a `.env` file in the root directory:

```env
# Application
NODE_ENV=development
PORT=4000
FRONTEND_URL=http://localhost:3000

# Database
MONGODB_URI=mongodb://localhost:27017/artifynft

# Redis
REDIS_HOST=localhost
REDIS_PORT=6379
REDIS_PASSWORD=

# IPFS
IPFS_HOST=localhost
IPFS_PORT=5001
IPFS_PROTOCOL=http
IPFS_GATEWAY=https://ipfs.io/ipfs

# Pinata (IPFS backup)
PINATA_API_KEY=your_pinata_api_key
PINATA_SECRET_KEY=your_pinata_secret_key
PINATA_GATEWAY=https://gateway.pinata.cloud

# Blockchain
NFT_CONTRACT_ADDRESS=0x...
AUCTION_CONTRACT_ADDRESS=0x...
MARKETPLACE_CONTRACT_ADDRESS=0x...
AIRDROP_CONTRACT_ADDRESS=0x...

# Ethereum RPC
MAINNET_RPC_URL=https://mainnet.infura.io/v3/YOUR_PROJECT_ID
GOERLI_RPC_URL=https://goerli.infura.io/v3/YOUR_PROJECT_ID
POLYGON_RPC_URL=https://polygon-rpc.com

# API Keys
ETHERSCAN_API_KEY=your_etherscan_api_key
POLYGONSCAN_API_KEY=your_polygonscan_api_key

# Security
JWT_SECRET=your_jwt_secret_key
TRUSTED_IPS=127.0.0.1,::1
```

## 🚀 Deployment

### Frontend Deployment (Vercel)

1. **Connect to Vercel**
   ```bash
   npm install -g vercel
   vercel login
   ```

2. **Deploy**
   ```bash
   vercel --prod
   ```

### Backend Deployment (Railway/Heroku)

1. **Prepare for production**
   ```bash
   npm run build
   ```

2. **Deploy to Railway**
   ```bash
   railway login
   railway init
   railway up
   ```

### Smart Contract Deployment

1. **Compile contracts**
   ```bash
   npm run compile
   ```

2. **Deploy to network**
   ```bash
   npm run deploy -- --network goerli
   ```

3. **Verify contracts**
   ```bash
   npm run verify -- --network goerli
   ```

## 🧪 Testing

### Run Tests
```bash
# Unit tests
npm run test

# Integration tests
npm run test:integration

# All tests with coverage
npm run test:coverage

# Watch mode
npm run test:watch
```

### Test Coverage
- Unit tests: 90%+ coverage
- Integration tests: API endpoints
- Contract tests: Smart contract functionality

## 📚 API Documentation

### REST API

#### Authentication
```bash
POST /api/auth/login
POST /api/auth/register
POST /api/auth/logout
```

#### NFTs
```bash
GET    /api/nfts              # List NFTs
POST   /api/nfts              # Create NFT
GET    /api/nfts/:id          # Get NFT
PUT    /api/nfts/:id          # Update NFT
DELETE /api/nfts/:id          # Delete NFT
```

#### Auctions
```bash
GET    /api/auctions          # List auctions
POST   /api/auctions          # Create auction
GET    /api/auctions/:id      # Get auction
POST   /api/auctions/:id/bid  # Place bid
```

#### Marketplace
```bash
GET    /api/marketplace/listings    # List items
POST   /api/marketplace/listings    # Create listing
GET    /api/marketplace/offers      # List offers
POST   /api/marketplace/offers      # Create offer
```

### GraphQL API

Access the GraphQL playground at `/graphql` in development mode.

#### Example Queries

```graphql
# Get featured NFTs
query GetFeaturedNFTs {
  featuredNFTs(limit: 10) {
    id
    name
    description
    image
    creator {
      username
      address
    }
    owner {
      username
      address
    }
  }
}

# Get active auctions
query GetActiveAuctions {
  activeAuctions {
    id
    nft {
      name
      image
    }
    startPrice
    currentBid
    endTime
    auctionType
  }
}
```

## 🔒 Security

### Smart Contract Security
- OpenZeppelin contracts for battle-tested security
- ReentrancyGuard for protection against reentrancy attacks
- Pausable functionality for emergency stops
- Access control with role-based permissions

### API Security
- JWT authentication with secure tokens
- Rate limiting to prevent abuse
- Input validation and sanitization
- CORS configuration for cross-origin requests
- Helmet.js for security headers

### Frontend Security
- Content Security Policy (CSP)
- XSS protection
- Secure wallet integration
- Input validation and sanitization

## 🤝 Contributing

We welcome contributions! Please see our [Contributing Guide](CONTRIBUTING.md) for details.

### Development Workflow

1. **Fork the repository**
2. **Create a feature branch**
   ```bash
   git checkout -b feature/amazing-feature
   ```
3. **Make your changes**
4. **Add tests for new functionality**
5. **Run the test suite**
   ```bash
   npm test
   ```
6. **Commit your changes**
   ```bash
   git commit -m "feat: add amazing feature"
   ```
7. **Push to your branch**
   ```bash
   git push origin feature/amazing-feature
   ```
8. **Open a Pull Request**

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🙏 Acknowledgments

- [OpenZeppelin](https://openzeppelin.com/) for secure smart contracts
- [Next.js](https://nextjs.org/) for the React framework
- [Tailwind CSS](https://tailwindcss.com/) for styling
- [IPFS](https://ipfs.io/) for decentralized storage
- [Ethers.js](https://docs.ethers.io/) for Ethereum interaction

## 📞 Support

- 📧 Email: support@artifynft.com
- 💬 Discord: [Join our community](https://discord.gg/artifynft)
- 🐛 Issues: [GitHub Issues](https://github.com/Gladys-Laurie/ArtifyNFT/issues)
- 📖 Docs: [Documentation](https://docs.artifynft.com)

## 🗺️ Roadmap

### Phase 1 (Current)
- ✅ Core NFT functionality
- ✅ Auction system
- ✅ Marketplace
- ✅ User management

### Phase 2 (Q2 2024)
- 🔄 Mobile app (React Native)
- 🔄 Advanced analytics
- 🔄 Social features
- 🔄 Creator tools

### Phase 3 (Q3 2024)
- 📋 Cross-chain support
- 📋 DAO governance
- 📋 AI-powered features
- 📋 Enterprise solutions

---

**Built with ❤️ for the decentralized future of digital art**
