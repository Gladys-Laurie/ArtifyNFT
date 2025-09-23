# Deployment Guide

This guide covers deploying ArtifyNFT to various environments, from development to production.

## Table of Contents

- [Prerequisites](#prerequisites)
- [Environment Setup](#environment-setup)
- [Local Development](#local-development)
- [Docker Deployment](#docker-deployment)
- [Cloud Deployment](#cloud-deployment)
- [Smart Contract Deployment](#smart-contract-deployment)
- [Monitoring and Maintenance](#monitoring-and-maintenance)
- [Troubleshooting](#troubleshooting)

## Prerequisites

### System Requirements

- **Node.js**: 18+ (LTS recommended)
- **npm**: 8+ or **yarn**: 1.22+
- **Docker**: 20+ (for containerized deployment)
- **Git**: 2.30+

### External Services

- **Database**: PostgreSQL 13+
- **Cache**: Redis 6+
- **Storage**: IPFS node or service
- **Blockchain**: Ethereum/Polygon RPC endpoint
- **CDN**: CloudFlare or similar (optional)

### API Keys

- **Infura/Alchemy**: Ethereum RPC access
- **IPFS**: Decentralized storage
- **Email**: SMTP service (optional)
- **Monitoring**: Sentry, DataDog, etc. (optional)

## Environment Setup

### 1. Clone Repository

```bash
git clone https://github.com/Gladys-Laurie/ArtifyNFT.git
cd ArtifyNFT
```

### 2. Install Dependencies

```bash
npm install
```

### 3. Environment Configuration

```bash
# Copy environment template
cp env.example .env.local

# Edit configuration
nano .env.local
```

### 4. Database Setup

```bash
# Start PostgreSQL
docker run -d \
  --name artifynft-postgres \
  -e POSTGRES_DB=artifynft \
  -e POSTGRES_USER=artifynft \
  -e POSTGRES_PASSWORD=password \
  -p 5432:5432 \
  postgres:15-alpine

# Run migrations
npm run db:migrate
```

### 5. Redis Setup

```bash
# Start Redis
docker run -d \
  --name artifynft-redis \
  -p 6379:6379 \
  redis:7-alpine
```

## Local Development

### 1. Start Development Servers

```bash
# Terminal 1: Frontend
npm run dev

# Terminal 2: Backend
npm run dev:backend

# Terminal 3: Smart Contracts
npm run dev:contracts
```

### 2. Access Applications

- **Frontend**: http://localhost:3000
- **Backend API**: http://localhost:4000
- **GraphQL Playground**: http://localhost:4000/graphql
- **Contract Tests**: `npm run test:contracts`

### 3. Development Tools

```bash
# Run tests
npm run test

# Lint code
npm run lint

# Format code
npm run format

# Type check
npm run type-check
```

## Docker Deployment

### 1. Build Images

```bash
# Build all images
docker-compose build

# Build specific service
docker-compose build frontend
docker-compose build backend
```

### 2. Start Services

```bash
# Start all services
docker-compose up -d

# View logs
docker-compose logs -f

# Check status
docker-compose ps
```

### 3. Environment Configuration

```bash
# Create production environment file
cp env.example .env.production

# Edit production settings
nano .env.production
```

### 4. Production Docker Compose

```yaml
# docker-compose.prod.yml
version: '3.8'

services:
  frontend:
    build:
      context: .
      dockerfile: Dockerfile
    environment:
      - NODE_ENV=production
      - NEXT_PUBLIC_APP_URL=https://artifynft.com
    ports:
      - "3000:3000"
    depends_on:
      - backend

  backend:
    build:
      context: .
      dockerfile: Dockerfile.backend
    environment:
      - NODE_ENV=production
      - DATABASE_URL=postgresql://user:pass@database:5432/artifynft
    ports:
      - "4000:4000"
    depends_on:
      - database
      - redis

  database:
    image: postgres:15-alpine
    environment:
      - POSTGRES_DB=artifynft
      - POSTGRES_USER=artifynft
      - POSTGRES_PASSWORD=secure_password
    volumes:
      - postgres_data:/var/lib/postgresql/data
    ports:
      - "5432:5432"

  redis:
    image: redis:7-alpine
    volumes:
      - redis_data:/data
    ports:
      - "6379:6379"

volumes:
  postgres_data:
  redis_data:
```

## Cloud Deployment

### AWS Deployment

#### 1. EC2 Instance Setup

```bash
# Launch EC2 instance (Ubuntu 20.04)
# Install Docker
sudo apt update
sudo apt install docker.io docker-compose

# Clone repository
git clone https://github.com/Gladys-Laurie/ArtifyNFT.git
cd ArtifyNFT
```

#### 2. RDS Database

```bash
# Create RDS PostgreSQL instance
# Update DATABASE_URL in .env.production
DATABASE_URL=postgresql://username:password@your-rds-endpoint:5432/artifynft
```

#### 3. ElastiCache Redis

```bash
# Create ElastiCache Redis cluster
# Update REDIS_URL in .env.production
REDIS_URL=redis://your-elasticache-endpoint:6379
```

#### 4. S3 Storage

```bash
# Create S3 bucket for file storage
# Update S3 configuration in .env.production
AWS_ACCESS_KEY_ID=your_access_key
AWS_SECRET_ACCESS_KEY=your_secret_key
AWS_S3_BUCKET=artifynft-storage
```

#### 5. Deploy with Docker

```bash
# Start production services
docker-compose -f docker-compose.prod.yml up -d

# Set up SSL with Let's Encrypt
sudo apt install certbot
sudo certbot certonly --standalone -d your-domain.com
```

### Google Cloud Platform

#### 1. Compute Engine

```bash
# Create VM instance
gcloud compute instances create artifynft-vm \
  --image-family=ubuntu-2004-lts \
  --image-project=ubuntu-os-cloud \
  --machine-type=e2-medium \
  --zone=us-central1-a
```

#### 2. Cloud SQL

```bash
# Create Cloud SQL instance
gcloud sql instances create artifynft-db \
  --database-version=POSTGRES_13 \
  --tier=db-f1-micro \
  --region=us-central1
```

#### 3. Cloud Storage

```bash
# Create storage bucket
gsutil mb gs://artifynft-storage
```

### DigitalOcean

#### 1. Droplet Setup

```bash
# Create droplet (Ubuntu 20.04)
# Install Docker
curl -fsSL https://get.docker.com -o get-docker.sh
sh get-docker.sh

# Install Docker Compose
sudo curl -L "https://github.com/docker/compose/releases/download/1.29.2/docker-compose-$(uname -s)-$(uname -m)" -o /usr/local/bin/docker-compose
sudo chmod +x /usr/local/bin/docker-compose
```

#### 2. Managed Database

```bash
# Create managed PostgreSQL database
# Update DATABASE_URL in .env.production
DATABASE_URL=postgresql://username:password@your-db-endpoint:25060/artifynft
```

#### 3. Spaces Storage

```bash
# Create Spaces bucket
# Update S3-compatible configuration
AWS_ENDPOINT=https://nyc3.digitaloceanspaces.com
AWS_S3_BUCKET=artifynft-storage
```

## Smart Contract Deployment

### 1. Network Configuration

```javascript
// hardhat.config.js
module.exports = {
  networks: {
    mainnet: {
      url: `https://mainnet.infura.io/v3/${process.env.INFURA_API_KEY}`,
      accounts: [process.env.PRIVATE_KEY]
    },
    polygon: {
      url: `https://polygon-mainnet.infura.io/v3/${process.env.INFURA_API_KEY}`,
      accounts: [process.env.PRIVATE_KEY]
    },
    sepolia: {
      url: `https://sepolia.infura.io/v3/${process.env.INFURA_API_KEY}`,
      accounts: [process.env.PRIVATE_KEY]
    }
  }
};
```

### 2. Deploy Contracts

```bash
# Deploy to testnet
npx hardhat run contracts/scripts/deploy.js --network sepolia

# Deploy to mainnet
npx hardhat run contracts/scripts/deploy.js --network mainnet

# Deploy to Polygon
npx hardhat run contracts/scripts/deploy.js --network polygon
```

### 3. Verify Contracts

```bash
# Verify on Etherscan
npx hardhat verify --network mainnet <contract-address>

# Verify on Polygonscan
npx hardhat verify --network polygon <contract-address>
```

### 4. Update Environment Variables

```bash
# Update contract addresses in .env.production
NEXT_PUBLIC_ARTIFY_NFT_CONTRACT=0x...
NEXT_PUBLIC_AUCTION_CONTRACT=0x...
NEXT_PUBLIC_MARKETPLACE_CONTRACT=0x...
NEXT_PUBLIC_AIRDROP_CONTRACT=0x...
```

## Monitoring and Maintenance

### 1. Health Checks

```bash
# Check service health
curl http://localhost:4000/health

# Check database connection
npm run db:health

# Check Redis connection
npm run redis:health
```

### 2. Log Monitoring

```bash
# View application logs
docker-compose logs -f frontend
docker-compose logs -f backend

# View system logs
journalctl -u docker -f
```

### 3. Performance Monitoring

```bash
# Monitor resource usage
docker stats

# Check database performance
npm run db:analyze

# Monitor API performance
npm run api:metrics
```

### 4. Backup Procedures

```bash
# Database backup
pg_dump -h localhost -U artifynft artifynft > backup.sql

# Redis backup
redis-cli --rdb backup.rdb

# File storage backup
aws s3 sync s3://artifynft-storage s3://artifynft-backup
```

### 5. Update Procedures

```bash
# Pull latest changes
git pull origin main

# Update dependencies
npm install

# Run migrations
npm run db:migrate

# Restart services
docker-compose restart
```

## Troubleshooting

### Common Issues

#### 1. Database Connection Issues

```bash
# Check database status
docker-compose ps database

# Check database logs
docker-compose logs database

# Test connection
npm run db:test
```

#### 2. Redis Connection Issues

```bash
# Check Redis status
docker-compose ps redis

# Check Redis logs
docker-compose logs redis

# Test connection
redis-cli ping
```

#### 3. Smart Contract Issues

```bash
# Check contract compilation
npx hardhat compile

# Run contract tests
npx hardhat test

# Check gas estimates
npx hardhat test --gas-report
```

#### 4. Frontend Build Issues

```bash
# Clear Next.js cache
rm -rf .next

# Reinstall dependencies
rm -rf node_modules
npm install

# Check TypeScript errors
npm run type-check
```

#### 5. API Issues

```bash
# Check API health
curl http://localhost:4000/health

# Check GraphQL schema
curl http://localhost:4000/graphql

# Test authentication
curl -H "Authorization: Bearer <token>" http://localhost:4000/api/user
```

### Performance Issues

#### 1. Slow Database Queries

```bash
# Analyze slow queries
npm run db:analyze

# Check database indexes
npm run db:indexes

# Optimize queries
npm run db:optimize
```

#### 2. High Memory Usage

```bash
# Check memory usage
docker stats

# Monitor Node.js memory
npm run monitor:memory

# Optimize memory usage
npm run optimize:memory
```

#### 3. Slow API Responses

```bash
# Check API performance
npm run api:performance

# Monitor response times
npm run monitor:response-times

# Optimize API endpoints
npm run optimize:api
```

### Security Issues

#### 1. Authentication Problems

```bash
# Check JWT configuration
npm run auth:check

# Test authentication flow
npm run auth:test

# Verify token validation
npm run auth:verify
```

#### 2. Rate Limiting Issues

```bash
# Check rate limiting
npm run rate-limit:check

# Test rate limits
npm run rate-limit:test

# Adjust rate limits
npm run rate-limit:configure
```

#### 3. CORS Issues

```bash
# Check CORS configuration
npm run cors:check

# Test CORS headers
npm run cors:test

# Update CORS settings
npm run cors:configure
```

## Support

For deployment support and questions:
- **Documentation**: [Deployment Docs](https://docs.artifynft.com/deployment)
- **GitHub Issues**: [Report deployment issues](https://github.com/Gladys-Laurie/ArtifyNFT/issues)
- **Discord**: [Deployment Support](https://discord.gg/artifynft)
- **Email**: [deployment@artifynft.com](mailto:deployment@artifynft.com)
