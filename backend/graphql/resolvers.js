// GraphQL resolvers for NFT operations
const { User, NFT, Auction } = require('../models');

const resolvers = {
  Query: {
    // Get all NFTs with pagination
    nfts: async (_, { page = 1, limit = 20, category, sortBy = 'createdAt', sortOrder = 'desc' }) => {
      const skip = (page - 1) * limit;
      const filter = category ? { 'metadata.category': category } : {};
      
      const nfts = await NFT.find(filter)
        .populate('creator', 'username walletAddress profile.avatar')
        .populate('owner', 'username walletAddress profile.avatar')
        .sort({ [sortBy]: sortOrder === 'desc' ? -1 : 1 })
        .skip(skip)
        .limit(limit);
      
      const total = await NFT.countDocuments(filter);
      
      return {
        nfts,
        pagination: {
          page,
          limit,
          total,
          pages: Math.ceil(total / limit)
        }
      };
    },

    // Get NFT by ID
    nft: async (_, { id }) => {
      return await NFT.findById(id)
        .populate('creator', 'username walletAddress profile')
        .populate('owner', 'username walletAddress profile');
    },

    // Get user's NFTs
    userNFTs: async (_, { userId, type = 'owned' }) => {
      const filter = type === 'created' ? { creator: userId } : { owner: userId };
      return await NFT.find(filter)
        .populate('creator', 'username walletAddress profile.avatar')
        .populate('owner', 'username walletAddress profile.avatar')
        .sort({ createdAt: -1 });
    },

    // Get active auctions
    auctions: async (_, { status = 'active' }) => {
      return await Auction.find({ status })
        .populate('nft')
        .populate('seller', 'username walletAddress profile.avatar')
        .populate('highestBidder', 'username walletAddress profile.avatar')
        .sort({ endTime: 1 });
    }
  },

  Mutation: {
    // Create new NFT
    createNFT: async (_, { input }, { user }) => {
      if (!user) throw new Error('Authentication required');
      
      const nft = new NFT({
        ...input,
        creator: user.id,
        owner: user.id
      });
      
      await nft.save();
      await nft.populate('creator', 'username walletAddress profile.avatar');
      
      return nft;
    },

    // Update NFT
    updateNFT: async (_, { id, input }, { user }) => {
      if (!user) throw new Error('Authentication required');
      
      const nft = await NFT.findById(id);
      if (!nft) throw new Error('NFT not found');
      
      if (nft.creator.toString() !== user.id) {
        throw new Error('Only the creator can update this NFT');
      }
      
      Object.assign(nft, input);
      nft.updatedAt = new Date();
      await nft.save();
      
      return nft;
    },

    // Create auction
    createAuction: async (_, { input }, { user }) => {
      if (!user) throw new Error('Authentication required');
      
      const nft = await NFT.findById(input.nftId);
      if (!nft) throw new Error('NFT not found');
      
      if (nft.owner.toString() !== user.id) {
        throw new Error('Only the owner can create an auction');
      }
      
      const auction = new Auction({
        ...input,
        seller: user.id,
        nft: nft._id
      });
      
      await auction.save();
      await auction.populate('nft');
      await auction.populate('seller', 'username walletAddress profile.avatar');
      
      return auction;
    }
  }
};

module.exports = resolvers;
