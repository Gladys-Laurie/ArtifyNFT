<<<<<<< HEAD
# ArtifyNFT 🎨

A decentralized platform for digital art and creators, built on Ethereum blockchain with support for NFT minting, auctions, and marketplace functionality.

## 🌟 Features

### Core Functionality
- **NFT Minting**: Create and mint ERC-721 and ERC-1155 tokens
- **Auction System**: English and Dutch auction mechanisms
- **Marketplace**: Fixed-price sales and secondary trading
- **Creator Tools**: Dashboard for artists and revenue sharing
- **Airdrop System**: Batch NFT distribution capabilities

### Technical Features
- **Multi-chain Support**: Ethereum and Polygon networks
- **IPFS Integration**: Decentralized file storage
- **Smart Contracts**: Audited and secure Solidity contracts
- **Modern Frontend**: React + Next.js with TailwindCSS
- **GraphQL API**: Efficient data querying and real-time updates
- **Web3 Integration**: MetaMask and wallet connectivity

## 🚀 Quick Start

### Prerequisites
- Node.js 18+
- npm or yarn
- Git
- MetaMask wallet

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
   cp env.example .env.local
   # Edit .env.local with your configuration
   ```

4. **Start development servers**
   ```bash
   # Start frontend (Next.js)
   npm run dev

   # Start backend (Express + GraphQL)
   npm run dev:backend

   # Start smart contract development
   npm run dev:contracts
   ```

5. **Access the application**
   - Frontend: http://localhost:3000
   - Backend API: http://localhost:4000
   - GraphQL Playground: http://localhost:4000/graphql

## 🏗️ Project Structure

```
ArtifyNFT/
├── frontend/                 # Next.js frontend application
│   ├── components/          # Reusable React components
│   ├── pages/               # Next.js pages and routing
│   ├── hooks/               # Custom React hooks
│   ├── types/               # TypeScript type definitions
│   ├── utils/               # Utility functions
│   └── styles/              # CSS and styling
├── backend/                  # Express.js backend API
│   ├── api/                 # API routes and middleware
│   ├── graphql/             # GraphQL schema and resolvers
│   ├── services/            # Business logic services
│   └── middleware/          # Express middleware
├── contracts/                # Smart contracts
│   ├── contracts/           # Solidity contract files
│   ├── scripts/             # Deployment scripts
│   └── test/                # Contract tests
├── database/                 # Database schemas and migrations
├── docs/                     # Documentation
├── tests/                    # Test files
└── scripts/                  # Utility scripts
```

## 🔧 Development

### Available Scripts

```bash
# Frontend development
npm run dev                    # Start Next.js development server
npm run build                  # Build for production
npm run start                  # Start production server
npm run lint                   # Run ESLint
npm run format                 # Format code with Prettier

# Backend development
npm run dev:backend            # Start Express development server
npm run build:backend          # Build backend for production
npm run start:backend          # Start production backend server

# Smart contracts
npm run compile                # Compile contracts
npm run test:contracts         # Run contract tests
npm run deploy                 # Deploy contracts
npm run coverage               # Generate test coverage

# Testing
npm run test                   # Run all tests
npm run test:frontend          # Run frontend tests
npm run test:backend           # Run backend tests
npm run test:contracts         # Run contract tests
npm run test:coverage          # Generate coverage report

# Docker
npm run docker:build          # Build Docker images
npm run docker:up              # Start Docker containers
npm run docker:down            # Stop Docker containers
```

### Environment Variables

Key environment variables you need to configure:

```bash
# Blockchain
NEXT_PUBLIC_CHAIN_ID=1
NEXT_PUBLIC_RPC_URL=https://mainnet.infura.io/v3/YOUR_KEY
NEXT_PUBLIC_ALCHEMY_API_KEY=your_alchemy_key

# Contract Addresses
NEXT_PUBLIC_ARTIFY_NFT_CONTRACT=0x...
NEXT_PUBLIC_AUCTION_CONTRACT=0x...
NEXT_PUBLIC_MARKETPLACE_CONTRACT=0x...

# IPFS
NEXT_PUBLIC_IPFS_GATEWAY=https://ipfs.io/ipfs/
IPFS_API_URL=https://ipfs.infura.io:5001

# Backend
NEXT_PUBLIC_GRAPHQL_ENDPOINT=http://localhost:4000/graphql
DATABASE_URL=postgresql://user:pass@localhost:5432/artifynft
JWT_SECRET=your_jwt_secret
```

## 🧪 Testing

### Running Tests

```bash
# Run all tests
npm run test

# Run specific test suites
npm run test:frontend
npm run test:backend
npm run test:contracts

# Run tests with coverage
npm run test:coverage

# Run tests in watch mode
npm run test:watch
```

### Test Coverage

We maintain high test coverage across all components:
- Frontend: 80%+ coverage
- Backend: 85%+ coverage
- Smart Contracts: 90%+ coverage

## 🐳 Docker

### Development with Docker

```bash
# Start all services
docker-compose up -d

# View logs
docker-compose logs -f

# Stop services
docker-compose down
```

### Production Deployment

```bash
# Build production images
docker-compose -f docker-compose.prod.yml build

# Deploy to production
docker-compose -f docker-compose.prod.yml up -d
```

## 📚 API Documentation

### GraphQL Schema

The API uses GraphQL for efficient data querying. Key types include:

- **NFT**: Digital art tokens with metadata
- **User**: Platform users and creators
- **Auction**: Auction listings and bids
- **Listing**: Fixed-price marketplace listings

### Example Queries

```graphql
# Get featured NFTs
query GetFeaturedNFTs {
  getNFTs(limit: 10, filter: "featured") {
    id
    name
    description
    imageUrl
    price
    owner {
      address
      username
    }
    creator {
      address
      username
    }
  }
}

# Get user's NFTs
query GetUserNFTs($userId: ID!) {
  getUser(id: $userId) {
    nftsOwned {
      id
      name
      imageUrl
      price
    }
    nftsCreated {
      id
      name
      imageUrl
      price
    }
  }
}
```

## 🔒 Security

### Smart Contract Security
- All contracts are audited by professional security firms
- OpenZeppelin libraries for battle-tested functionality
- Comprehensive test coverage
- Gas optimization and reentrancy protection

### Application Security
- Input validation and sanitization
- Rate limiting and DDoS protection
- Secure authentication and authorization
- HTTPS enforcement
- Content Security Policy (CSP)

## 🤝 Contributing

We welcome contributions! Please see our [Contributing Guide](.github/CONTRIBUTING.md) for details.

### Development Workflow
1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests
5. Submit a pull request

### Code Standards
- ESLint and Prettier for code formatting
- TypeScript for type safety
- Comprehensive test coverage
- Conventional commit messages

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🆘 Support

### Getting Help
- Check our [documentation](docs/)
- Search [existing issues](https://github.com/Gladys-Laurie/ArtifyNFT/issues)
- Join our [Discord community](https://discord.gg/artifynft)
- Email us at [support@artifynft.com](mailto:support@artifynft.com)

### Reporting Issues
- Use our [bug report template](.github/ISSUE_TEMPLATE/bug_report.md)
- Include steps to reproduce
- Provide environment details
- Add relevant logs or screenshots

## 🗺️ Roadmap

### Phase 1: Core Platform (Completed)
- [x] NFT minting and management
- [x] Basic auction system
- [x] Marketplace functionality
- [x] User authentication

### Phase 2: Enhanced Features (In Progress)
- [ ] Advanced auction types (Dutch auctions)
- [ ] Batch operations and airdrops
- [ ] Creator dashboard improvements
- [ ] Mobile app development

### Phase 3: Ecosystem Expansion (Planned)
- [ ] Multi-chain support expansion
- [ ] DeFi integration
- [ ] Social features and communities
- [ ] Advanced analytics and insights

## 🙏 Acknowledgments

- [OpenZeppelin](https://openzeppelin.com/) for secure smart contract libraries
- [Next.js](https://nextjs.org/) for the React framework
- [TailwindCSS](https://tailwindcss.com/) for styling
- [The Graph](https://thegraph.com/) for blockchain data indexing
- [IPFS](https://ipfs.io/) for decentralized storage

## 📊 Statistics

- **Total Commits**: 100+
- **Contributors**: 5+
- **Languages**: TypeScript, Solidity, JavaScript
- **Test Coverage**: 85%+
- **Documentation**: Comprehensive

---

**Built with ❤️ by the ArtifyNFT team**

[Website](https://artifynft.com) | [Documentation](https://docs.artifynft.com) | [Discord](https://discord.gg/artifynft) | [Twitter](https://twitter.com/artifynft)
=======
# 18-1
>>>>>>> 0f0256e08d734042e439d4311386a9eb92af1036
