const { gql } = require('apollo-server-express');

const typeDefs = gql`
  scalar Date
  scalar JSON

  type User {
    id: ID!
    address: String!
    username: String
    bio: String
    avatar: String
    verified: Boolean!
    createdAt: Date!
    updatedAt: Date!
    nfts: [NFT!]!
    collections: [Collection!]!
    stats: UserStats!
  }

  type UserStats {
    totalSales: Float!
    totalVolume: Float!
    followers: Int!
    following: Int!
    nftCount: Int!
    collectionCount: Int!
  }

  type NFT {
    id: ID!
    tokenId: Int!
    name: String!
    description: String!
    image: String!
    animationUrl: String
    attributes: [NFTAttribute!]!
    creator: User!
    owner: User!
    contractAddress: String!
    tokenStandard: TokenStandard!
    createdAt: Date!
    updatedAt: Date!
    listings: [Listing!]!
    auctions: [Auction!]!
    offers: [Offer!]!
    collection: Collection
    metadata: JSON
  }

  type NFTAttribute {
    trait_type: String!
    value: String!
    display_type: String
  }

  enum TokenStandard {
    ERC721
    ERC1155
  }

  type Collection {
    id: ID!
    name: String!
    description: String!
    image: String!
    bannerImage: String
    creator: User!
    nfts: [NFT!]!
    createdAt: Date!
    updatedAt: Date!
    stats: CollectionStats!
  }

  type CollectionStats {
    totalSupply: Int!
    floorPrice: Float
    totalVolume: Float!
    owners: Int!
  }

  type Auction {
    id: ID!
    nft: NFT!
    seller: User!
    startPrice: Float!
    reservePrice: Float
    currentBid: Float!
    highestBidder: User
    startTime: Date!
    endTime: Date!
    status: AuctionStatus!
    auctionType: AuctionType!
    bids: [Bid!]!
    createdAt: Date!
    updatedAt: Date!
  }

  enum AuctionStatus {
    ACTIVE
    ENDED
    CANCELLED
    SETTLED
  }

  enum AuctionType {
    ENGLISH
    DUTCH
    SEALED_BID
  }

  type Bid {
    id: ID!
    auction: Auction!
    bidder: User!
    amount: Float!
    timestamp: Date!
    status: BidStatus!
  }

  enum BidStatus {
    ACTIVE
    OUTBID
    WON
    LOST
  }

  type Listing {
    id: ID!
    nft: NFT!
    seller: User!
    price: Float!
    currency: String!
    status: ListingStatus!
    createdAt: Date!
    updatedAt: Date!
  }

  enum ListingStatus {
    ACTIVE
    SOLD
    CANCELLED
  }

  type Offer {
    id: ID!
    nft: NFT!
    offerer: User!
    amount: Float!
    quantity: Int!
    expirationTime: Date!
    status: OfferStatus!
    createdAt: Date!
    updatedAt: Date!
  }

  enum OfferStatus {
    ACTIVE
    ACCEPTED
    CANCELLED
    EXPIRED
  }

  type Transaction {
    id: ID!
    type: TransactionType!
    from: User!
    to: User!
    nft: NFT
    amount: Float
    currency: String
    txHash: String!
    blockNumber: Int!
    timestamp: Date!
    status: TransactionStatus!
  }

  enum TransactionType {
    MINT
    TRANSFER
    SALE
    BID
    AUCTION_SETTLE
    AIRDROP
  }

  enum TransactionStatus {
    PENDING
    CONFIRMED
    FAILED
  }

  type Analytics {
    totalNFTs: Int!
    totalUsers: Int!
    totalVolume: Float!
    totalTransactions: Int!
    averagePrice: Float!
    floorPrice: Float!
    topCollections: [Collection!]!
    topCreators: [User!]!
    recentActivity: [Transaction!]!
  }

  type PaginatedNFTs {
    items: [NFT!]!
    total: Int!
    page: Int!
    limit: Int!
    hasNext: Boolean!
    hasPrev: Boolean!
  }

  type PaginatedAuctions {
    items: [Auction!]!
    total: Int!
    page: Int!
    limit: Int!
    hasNext: Boolean!
    hasPrev: Boolean!
  }

  type PaginatedUsers {
    items: [User!]!
    total: Int!
    page: Int!
    limit: Int!
    hasNext: Boolean!
    hasPrev: Boolean!
  }

  type Query {
    # User queries
    me: User
    user(id: ID!): User
    users(page: Int = 1, limit: Int = 20): PaginatedUsers!
    searchUsers(query: String!): [User!]!

    # NFT queries
    nft(id: ID!): NFT
    nfts(
      page: Int = 1
      limit: Int = 20
      creator: ID
      owner: ID
      collection: ID
      sortBy: String = "createdAt"
      sortOrder: String = "desc"
    ): PaginatedNFTs!
    searchNFTs(query: String!): [NFT!]!
    featuredNFTs(limit: Int = 10): [NFT!]!
    trendingNFTs(limit: Int = 10): [NFT!]!

    # Collection queries
    collection(id: ID!): Collection
    collections(
      page: Int = 1
      limit: Int = 20
      creator: ID
      sortBy: String = "createdAt"
      sortOrder: String = "desc"
    ): [Collection!]!
    searchCollections(query: String!): [Collection!]!

    # Auction queries
    auction(id: ID!): Auction
    auctions(
      page: Int = 1
      limit: Int = 20
      status: AuctionStatus
      auctionType: AuctionType
      sortBy: String = "endTime"
      sortOrder: String = "asc"
    ): PaginatedAuctions!
    activeAuctions: [Auction!]!
    endingSoonAuctions: [Auction!]!

    # Marketplace queries
    listings(
      page: Int = 1
      limit: Int = 20
      seller: ID
      status: ListingStatus
      minPrice: Float
      maxPrice: Float
      sortBy: String = "createdAt"
      sortOrder: String = "desc"
    ): [Listing!]!
    offers(
      page: Int = 1
      limit: Int = 20
      offerer: ID
      status: OfferStatus
    ): [Offer!]!

    # Analytics queries
    analytics: Analytics!
    userAnalytics(userId: ID!): UserStats!
    collectionAnalytics(collectionId: ID!): CollectionStats!

    # Transaction queries
    transactions(
      page: Int = 1
      limit: Int = 20
      user: ID
      nft: ID
      type: TransactionType
    ): [Transaction!]!
  }

  type Mutation {
    # User mutations
    updateProfile(input: UpdateProfileInput!): User!
    followUser(userId: ID!): Boolean!
    unfollowUser(userId: ID!): Boolean!

    # NFT mutations
    createNFT(input: CreateNFTInput!): NFT!
    updateNFT(id: ID!, input: UpdateNFTInput!): NFT!
    transferNFT(id: ID!, to: String!): Transaction!

    # Collection mutations
    createCollection(input: CreateCollectionInput!): Collection!
    updateCollection(id: ID!, input: UpdateCollectionInput!): Collection!
    addNFTToCollection(collectionId: ID!, nftId: ID!): Collection!

    # Auction mutations
    createAuction(input: CreateAuctionInput!): Auction!
    placeBid(auctionId: ID!, amount: Float!): Bid!
    endAuction(auctionId: ID!): Auction!
    cancelAuction(auctionId: ID!): Auction!

    # Marketplace mutations
    createListing(input: CreateListingInput!): Listing!
    updateListing(id: ID!, input: UpdateListingInput!): Listing!
    cancelListing(id: ID!): Listing!
    buyNFT(listingId: ID!): Transaction!
    createOffer(input: CreateOfferInput!): Offer!
    acceptOffer(offerId: ID!): Transaction!
    cancelOffer(offerId: ID!): Offer!

    # Airdrop mutations
    createAirdrop(input: CreateAirdropInput!): Airdrop!
    claimAirdrop(airdropId: ID!): Transaction!
  }

  input UpdateProfileInput {
    username: String
    bio: String
    avatar: String
  }

  input CreateNFTInput {
    name: String!
    description: String!
    image: String!
    animationUrl: String
    attributes: [NFTAttributeInput!]!
    collection: ID
    royalty: Float = 5.0
  }

  input NFTAttributeInput {
    trait_type: String!
    value: String!
    display_type: String
  }

  input UpdateNFTInput {
    name: String
    description: String
    attributes: [NFTAttributeInput!]
  }

  input CreateCollectionInput {
    name: String!
    description: String!
    image: String!
    bannerImage: String
  }

  input UpdateCollectionInput {
    name: String
    description: String
    image: String
    bannerImage: String
  }

  input CreateAuctionInput {
    nftId: ID!
    startPrice: Float!
    reservePrice: Float
    duration: Int! # in hours
    auctionType: AuctionType!
  }

  input CreateListingInput {
    nftId: ID!
    price: Float!
    currency: String = "ETH"
    duration: Int # in days
  }

  input UpdateListingInput {
    price: Float
    duration: Int
  }

  input CreateOfferInput {
    nftId: ID!
    amount: Float!
    quantity: Int = 1
    expirationTime: Date!
  }

  input CreateAirdropInput {
    nftId: ID!
    recipients: [String!]!
    quantities: [Int!]!
    duration: Int! # in days
  }

  type Airdrop {
    id: ID!
    nft: NFT!
    creator: User!
    recipients: [String!]!
    quantities: [Int!]!
    totalQuantity: Int!
    distributedQuantity: Int!
    status: AirdropStatus!
    startTime: Date!
    endTime: Date!
    createdAt: Date!
    updatedAt: Date!
  }

  enum AirdropStatus {
    ACTIVE
    COMPLETED
    CANCELLED
  }
`;

module.exports = { typeDefs };
