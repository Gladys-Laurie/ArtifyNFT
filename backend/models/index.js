// Database models for ArtifyNFT
const mongoose = require('mongoose');

// User schema
const userSchema = new mongoose.Schema({
  walletAddress: {
    type: String,
    required: true,
    unique: true,
    lowercase: true
  },
  username: {
    type: String,
    required: true,
    unique: true,
    trim: true
  },
  email: {
    type: String,
    required: true,
    unique: true,
    lowercase: true
  },
  profile: {
    bio: String,
    avatar: String,
    socialLinks: {
      twitter: String,
      instagram: String,
      website: String
    }
  },
  stats: {
    nftsCreated: { type: Number, default: 0 },
    nftsOwned: { type: Number, default: 0 },
    totalVolume: { type: Number, default: 0 }
  },
  isVerified: { type: Boolean, default: false },
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
});

// NFT schema
const nftSchema = new mongoose.Schema({
  tokenId: { type: Number, required: true },
  contractAddress: { type: String, required: true },
  creator: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  owner: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  metadata: {
    name: { type: String, required: true },
    description: String,
    image: String,
    attributes: [{
      trait_type: String,
      value: mongoose.Schema.Types.Mixed
    }],
    external_url: String,
    background_color: String
  },
  price: { type: Number, default: 0 },
  isListed: { type: Boolean, default: false },
  isAuction: { type: Boolean, default: false },
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
});

// Auction schema
const auctionSchema = new mongoose.Schema({
  nft: { type: mongoose.Schema.Types.ObjectId, ref: 'NFT', required: true },
  seller: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  startingPrice: { type: Number, required: true },
  currentBid: { type: Number, default: 0 },
  highestBidder: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  startTime: { type: Date, required: true },
  endTime: { type: Date, required: true },
  status: { 
    type: String, 
    enum: ['active', 'ended', 'cancelled'], 
    default: 'active' 
  },
  bids: [{
    bidder: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    amount: Number,
    timestamp: { type: Date, default: Date.now }
  }],
  createdAt: { type: Date, default: Date.now }
});

module.exports = {
  User: mongoose.model('User', userSchema),
  NFT: mongoose.model('NFT', nftSchema),
  Auction: mongoose.model('Auction', auctionSchema)
};
