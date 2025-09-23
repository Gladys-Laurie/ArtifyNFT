# ArtifyNFT API Documentation

## Overview

The ArtifyNFT API provides comprehensive access to all platform functionality through GraphQL and REST endpoints. This documentation covers authentication, endpoints, data models, and usage examples.

## Base URL

- **Development**: `http://localhost:4000`
- **Production**: `https://api.artifynft.com`

## Authentication

### JWT Authentication

Most API endpoints require authentication using JWT tokens.

```bash
# Include token in Authorization header
Authorization: Bearer <your-jwt-token>
```

### Web3 Authentication

For blockchain operations, users must connect their Web3 wallet (MetaMask, etc.).

```javascript
// Example: Connect wallet
const provider = new ethers.BrowserProvider(window.ethereum);
const signer = await provider.getSigner();
const address = await signer.getAddress();
```

## GraphQL API

### Endpoint

- **GraphQL Playground**: `http://localhost:4000/graphql`
- **GraphQL Endpoint**: `http://localhost:4000/graphql`

### Schema Overview

```graphql
type Query {
  # NFT queries
  getNFT(id: ID!): NFT
  getNFTs(limit: Int, offset: Int, filter: String): [NFT!]
  
  # User queries
  getUser(id: ID!): User
  getUsers(limit: Int, offset: Int): [User!]
  
  # Auction queries
  getAuction(id: ID!): Auction
  getAuctions(limit: Int, offset: Int, status: String): [Auction!]
  
  # Listing queries
  getListing(id: ID!): Listing
  getListings(limit: Int, offset: Int, active: Boolean): [Listing!]
}

type Mutation {
  # NFT mutations
  createNFT(input: CreateNFTInput!): NFT!
  updateNFT(id: ID!, input: UpdateNFTInput!): NFT!
  deleteNFT(id: ID!): Boolean
  
  # User mutations
  createUser(input: CreateUserInput!): User!
  updateUser(id: ID!, input: UpdateUserInput!): User!
  
  # Auction mutations
  startAuction(input: StartAuctionInput!): Auction!
  placeBid(auctionId: ID!, amount: String!): Auction!
  endAuction(auctionId: ID!): Auction!
  
  # Marketplace mutations
  listNFTForSale(input: ListNFTInput!): Listing!
  buyNFT(listingId: ID!): Listing!
  cancelListing(listingId: ID!): Listing!
}
```

### Data Types

#### NFT

```graphql
type NFT {
  id: ID!
  name: String!
  description: String
  imageUrl: String!
  owner: User!
  price: String!
  isListed: Boolean!
  creator: User!
  collection: String
  tokenId: String!
  contractAddress: String!
  metadataURI: String!
  createdAt: Date!
  updatedAt: Date!
}
```

#### User

```graphql
type User {
  id: ID!
  address: String!
  username: String
  bio: String
  avatarUrl: String
  nftsOwned: [NFT!]
  nftsCreated: [NFT!]
  createdAt: Date!
  updatedAt: Date!
}
```

#### Auction

```graphql
type Auction {
  id: ID!
  nft: NFT!
  seller: User!
  highestBid: String!
  highestBidder: User
  endTime: Date!
  started: Boolean!
  ended: Boolean!
  minBid: String!
  createdAt: Date!
  updatedAt: Date!
}
```

#### Listing

```graphql
type Listing {
  id: ID!
  nft: NFT!
  seller: User!
  price: String!
  active: Boolean!
  createdAt: Date!
  updatedAt: Date!
}
```

### Example Queries

#### Get Featured NFTs

```graphql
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
```

#### Get User's NFTs

```graphql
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

#### Get Live Auctions

```graphql
query GetLiveAuctions {
  getAuctions(limit: 20, status: "active") {
    id
    nft {
      id
      name
      imageUrl
    }
    seller {
      address
      username
    }
    highestBid
    highestBidder {
      address
    }
    endTime
    minBid
  }
}
```

### Example Mutations

#### Create NFT

```graphql
mutation CreateNFT($input: CreateNFTInput!) {
  createNFT(input: $input) {
    id
    name
    description
    imageUrl
    price
    creator {
      address
      username
    }
  }
}
```

#### Start Auction

```graphql
mutation StartAuction($input: StartAuctionInput!) {
  startAuction(input: $input) {
    id
    nft {
      id
      name
    }
    seller {
      address
    }
    endTime
    minBid
  }
}
```

#### Place Bid

```graphql
mutation PlaceBid($auctionId: ID!, $amount: String!) {
  placeBid(auctionId: $auctionId, amount: $amount) {
    id
    highestBid
    highestBidder {
      address
    }
  }
}
```

## REST API

### Authentication Endpoints

#### POST /auth/login
Authenticate user with wallet signature.

```bash
curl -X POST http://localhost:4000/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "address": "0x...",
    "signature": "0x...",
    "message": "Sign this message to authenticate"
  }'
```

#### POST /auth/refresh
Refresh JWT token.

```bash
curl -X POST http://localhost:4000/auth/refresh \
  -H "Authorization: Bearer <token>"
```

### NFT Endpoints

#### GET /api/nfts
Get list of NFTs with pagination and filtering.

```bash
curl "http://localhost:4000/api/nfts?limit=10&offset=0&filter=featured"
```

#### GET /api/nfts/:id
Get specific NFT by ID.

```bash
curl "http://localhost:4000/api/nfts/123"
```

#### POST /api/nfts
Create new NFT (requires authentication).

```bash
curl -X POST http://localhost:4000/api/nfts \
  -H "Authorization: Bearer <token>" \
  -H "Content-Type: application/json" \
  -d '{
    "name": "My NFT",
    "description": "A beautiful digital art piece",
    "imageUrl": "https://ipfs.io/ipfs/...",
    "price": "1000000000000000000",
    "collection": "My Collection"
  }'
```

#### PUT /api/nfts/:id
Update NFT (requires authentication).

```bash
curl -X PUT http://localhost:4000/api/nfts/123 \
  -H "Authorization: Bearer <token>" \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Updated NFT Name",
    "price": "2000000000000000000"
  }'
```

#### DELETE /api/nfts/:id
Delete NFT (requires authentication).

```bash
curl -X DELETE http://localhost:4000/api/nfts/123 \
  -H "Authorization: Bearer <token>"
```

### Auction Endpoints

#### GET /api/auctions
Get list of auctions.

```bash
curl "http://localhost:4000/api/auctions?limit=10&status=active"
```

#### GET /api/auctions/:id
Get specific auction by ID.

```bash
curl "http://localhost:4000/api/auctions/123"
```

#### POST /api/auctions
Start new auction (requires authentication).

```bash
curl -X POST http://localhost:4000/api/auctions \
  -H "Authorization: Bearer <token>" \
  -H "Content-Type: application/json" \
  -d '{
    "nftId": "123",
    "minBid": "1000000000000000000",
    "duration": 86400
  }'
```

#### POST /api/auctions/:id/bid
Place bid on auction (requires authentication).

```bash
curl -X POST http://localhost:4000/api/auctions/123/bid \
  -H "Authorization: Bearer <token>" \
  -H "Content-Type: application/json" \
  -d '{
    "amount": "1500000000000000000"
  }'
```

#### POST /api/auctions/:id/end
End auction (requires authentication).

```bash
curl -X POST http://localhost:4000/api/auctions/123/end \
  -H "Authorization: Bearer <token>"
```

### Marketplace Endpoints

#### GET /api/listings
Get list of marketplace listings.

```bash
curl "http://localhost:4000/api/listings?limit=10&active=true"
```

#### GET /api/listings/:id
Get specific listing by ID.

```bash
curl "http://localhost:4000/api/listings/123"
```

#### POST /api/listings
List NFT for sale (requires authentication).

```bash
curl -X POST http://localhost:4000/api/listings \
  -H "Authorization: Bearer <token>" \
  -H "Content-Type: application/json" \
  -d '{
    "nftId": "123",
    "price": "1000000000000000000"
  }'
```

#### POST /api/listings/:id/buy
Buy NFT from listing (requires authentication).

```bash
curl -X POST http://localhost:4000/api/listings/123/buy \
  -H "Authorization: Bearer <token>"
```

#### DELETE /api/listings/:id
Cancel listing (requires authentication).

```bash
curl -X DELETE http://localhost:4000/api/listings/123 \
  -H "Authorization: Bearer <token>"
```

### User Endpoints

#### GET /api/users
Get list of users.

```bash
curl "http://localhost:4000/api/users?limit=10"
```

#### GET /api/users/:id
Get specific user by ID.

```bash
curl "http://localhost:4000/api/users/123"
```

#### POST /api/users
Create new user.

```bash
curl -X POST http://localhost:4000/api/users \
  -H "Content-Type: application/json" \
  -d '{
    "address": "0x...",
    "username": "artist123",
    "bio": "Digital artist creating unique NFTs"
  }'
```

#### PUT /api/users/:id
Update user profile (requires authentication).

```bash
curl -X PUT http://localhost:4000/api/users/123 \
  -H "Authorization: Bearer <token>" \
  -H "Content-Type: application/json" \
  -d '{
    "username": "updated_username",
    "bio": "Updated bio"
  }'
```

## Error Handling

### Error Response Format

```json
{
  "success": false,
  "error": "Error message",
  "code": "ERROR_CODE",
  "details": {
    "field": "Additional error details"
  }
}
```

### Common Error Codes

- `UNAUTHORIZED`: Authentication required
- `FORBIDDEN`: Insufficient permissions
- `NOT_FOUND`: Resource not found
- `VALIDATION_ERROR`: Invalid input data
- `RATE_LIMIT_EXCEEDED`: Too many requests
- `INTERNAL_ERROR`: Server error

### Example Error Responses

#### 401 Unauthorized

```json
{
  "success": false,
  "error": "Authentication required",
  "code": "UNAUTHORIZED"
}
```

#### 400 Bad Request

```json
{
  "success": false,
  "error": "Validation failed",
  "code": "VALIDATION_ERROR",
  "details": {
    "name": "Name is required",
    "price": "Price must be greater than 0"
  }
}
```

#### 404 Not Found

```json
{
  "success": false,
  "error": "NFT not found",
  "code": "NOT_FOUND"
}
```

## Rate Limiting

### Limits

- **General API**: 100 requests per 15 minutes
- **Authentication**: 5 requests per hour
- **File Upload**: 10 requests per hour

### Headers

```http
X-RateLimit-Limit: 100
X-RateLimit-Remaining: 95
X-RateLimit-Reset: 1640995200
```

### Exceeding Limits

When rate limits are exceeded, the API returns a 429 status code:

```json
{
  "success": false,
  "error": "Rate limit exceeded",
  "code": "RATE_LIMIT_EXCEEDED",
  "retryAfter": 900
}
```

## WebSocket API

### Connection

```javascript
const ws = new WebSocket('ws://localhost:4000/ws');

ws.onopen = () => {
  console.log('Connected to WebSocket');
};

ws.onmessage = (event) => {
  const data = JSON.parse(event.data);
  console.log('Received:', data);
};
```

### Events

#### Auction Updates

```javascript
// Subscribe to auction updates
ws.send(JSON.stringify({
  type: 'subscribe',
  channel: 'auction',
  auctionId: '123'
}));

// Receive auction updates
{
  "type": "auction_update",
  "data": {
    "auctionId": "123",
    "highestBid": "1500000000000000000",
    "highestBidder": "0x...",
    "endTime": "2024-01-15T12:00:00Z"
  }
}
```

#### New Listings

```javascript
// Subscribe to new listings
ws.send(JSON.stringify({
  type: 'subscribe',
  channel: 'listings'
}));

// Receive new listing notifications
{
  "type": "new_listing",
  "data": {
    "listingId": "456",
    "nft": {
      "id": "123",
      "name": "New NFT",
      "imageUrl": "https://..."
    },
    "price": "1000000000000000000"
  }
}
```

## SDK Examples

### JavaScript/TypeScript

```javascript
import { ArtifyNFTClient } from '@artifynft/sdk';

const client = new ArtifyNFTClient({
  apiUrl: 'http://localhost:4000',
  wsUrl: 'ws://localhost:4000/ws'
});

// Get featured NFTs
const nfts = await client.getNFTs({ limit: 10, filter: 'featured' });

// Create NFT
const nft = await client.createNFT({
  name: 'My NFT',
  description: 'A beautiful digital art piece',
  imageUrl: 'https://ipfs.io/ipfs/...',
  price: '1000000000000000000'
});

// Start auction
const auction = await client.startAuction({
  nftId: nft.id,
  minBid: '1000000000000000000',
  duration: 86400
});
```

### Python

```python
from artifynft import ArtifyNFTClient

client = ArtifyNFTClient(
    api_url='http://localhost:4000',
    ws_url='ws://localhost:4000/ws'
)

# Get featured NFTs
nfts = client.get_nfts(limit=10, filter='featured')

# Create NFT
nft = client.create_nft(
    name='My NFT',
    description='A beautiful digital art piece',
    image_url='https://ipfs.io/ipfs/...',
    price='1000000000000000000'
)

# Start auction
auction = client.start_auction(
    nft_id=nft.id,
    min_bid='1000000000000000000',
    duration=86400
)
```

## Testing

### Test Environment

- **Base URL**: `http://localhost:4000`
- **Test Database**: Separate test database
- **Mock Data**: Pre-populated test data

### Test Endpoints

```bash
# Health check
curl http://localhost:4000/health

# API status
curl http://localhost:4000/api/status
```

## Support

For API support and questions:
- **Documentation**: [API Docs](https://docs.artifynft.com/api)
- **GitHub Issues**: [Report bugs](https://github.com/Gladys-Laurie/ArtifyNFT/issues)
- **Discord**: [Developer Community](https://discord.gg/artifynft)
- **Email**: [api-support@artifynft.com](mailto:api-support@artifynft.com)
