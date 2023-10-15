const { AuthenticationError, ForbiddenError, UserInputError } = require('apollo-server-express');
const { NFTService } = require('../services/NFTService');
const { UserService } = require('../services/UserService');
const { AuctionService } = require('../services/AuctionService');
const { MarketplaceService } = require('../services/MarketplaceService');
const { CollectionService } = require('../services/CollectionService');
const { AnalyticsService } = require('../services/AnalyticsService');

const resolvers = {
  Query: {
    // User queries
    me: async (parent, args, context) => {
      if (!context.user) {
        throw new AuthenticationError('You must be logged in');
      }
      return await UserService.getUserById(context.user.id);
    },

    user: async (parent, { id }, context) => {
      return await UserService.getUserById(id);
    },

    users: async (parent, { page, limit }, context) => {
      return await UserService.getUsers({ page, limit });
    },

    searchUsers: async (parent, { query }, context) => {
      return await UserService.searchUsers(query);
    },

    // NFT queries
    nft: async (parent, { id }, context) => {
      return await NFTService.getNFTById(id);
    },

    nfts: async (parent, { page, limit, creator, owner, collection, sortBy, sortOrder }, context) => {
      const filters = { creator, owner, collection, sortBy, sortOrder };
      return await NFTService.getNFTs({ page, limit, ...filters });
    },

    searchNFTs: async (parent, { query }, context) => {
      return await NFTService.searchNFTs(query);
    },

    featuredNFTs: async (parent, { limit }, context) => {
      return await NFTService.getFeaturedNFTs(limit);
    },

    trendingNFTs: async (parent, { limit }, context) => {
      return await NFTService.getTrendingNFTs(limit);
    },

    // Collection queries
    collection: async (parent, { id }, context) => {
      return await CollectionService.getCollectionById(id);
    },

    collections: async (parent, { page, limit, creator, sortBy, sortOrder }, context) => {
      const filters = { creator, sortBy, sortOrder };
      return await CollectionService.getCollections({ page, limit, ...filters });
    },

    searchCollections: async (parent, { query }, context) => {
      return await CollectionService.searchCollections(query);
    },

    // Auction queries
    auction: async (parent, { id }, context) => {
      return await AuctionService.getAuctionById(id);
    },

    auctions: async (parent, { page, limit, status, auctionType, sortBy, sortOrder }, context) => {
      const filters = { status, auctionType, sortBy, sortOrder };
      return await AuctionService.getAuctions({ page, limit, ...filters });
    },

    activeAuctions: async (parent, args, context) => {
      return await AuctionService.getActiveAuctions();
    },

    endingSoonAuctions: async (parent, args, context) => {
      return await AuctionService.getEndingSoonAuctions();
    },

    // Marketplace queries
    listings: async (parent, { page, limit, seller, status, minPrice, maxPrice, sortBy, sortOrder }, context) => {
      const filters = { seller, status, minPrice, maxPrice, sortBy, sortOrder };
      return await MarketplaceService.getListings({ page, limit, ...filters });
    },

    offers: async (parent, { page, limit, offerer, status }, context) => {
      const filters = { offerer, status };
      return await MarketplaceService.getOffers({ page, limit, ...filters });
    },

    // Analytics queries
    analytics: async (parent, args, context) => {
      return await AnalyticsService.getPlatformAnalytics();
    },

    userAnalytics: async (parent, { userId }, context) => {
      return await AnalyticsService.getUserAnalytics(userId);
    },

    collectionAnalytics: async (parent, { collectionId }, context) => {
      return await AnalyticsService.getCollectionAnalytics(collectionId);
    },

    // Transaction queries
    transactions: async (parent, { page, limit, user, nft, type }, context) => {
      const filters = { user, nft, type };
      return await NFTService.getTransactions({ page, limit, ...filters });
    }
  },

  Mutation: {
    // User mutations
    updateProfile: async (parent, { input }, context) => {
      if (!context.user) {
        throw new AuthenticationError('You must be logged in');
      }
      return await UserService.updateProfile(context.user.id, input);
    },

    followUser: async (parent, { userId }, context) => {
      if (!context.user) {
        throw new AuthenticationError('You must be logged in');
      }
      return await UserService.followUser(context.user.id, userId);
    },

    unfollowUser: async (parent, { userId }, context) => {
      if (!context.user) {
        throw new AuthenticationError('You must be logged in');
      }
      return await UserService.unfollowUser(context.user.id, userId);
    },

    // NFT mutations
    createNFT: async (parent, { input }, context) => {
      if (!context.user) {
        throw new AuthenticationError('You must be logged in');
      }
      return await NFTService.createNFT(context.user.id, input);
    },

    updateNFT: async (parent, { id, input }, context) => {
      if (!context.user) {
        throw new AuthenticationError('You must be logged in');
      }
      
      const nft = await NFTService.getNFTById(id);
      if (nft.creator.id !== context.user.id) {
        throw new ForbiddenError('You can only update your own NFTs');
      }
      
      return await NFTService.updateNFT(id, input);
    },

    transferNFT: async (parent, { id, to }, context) => {
      if (!context.user) {
        throw new AuthenticationError('You must be logged in');
      }
      
      const nft = await NFTService.getNFTById(id);
      if (nft.owner.id !== context.user.id) {
        throw new ForbiddenError('You can only transfer NFTs you own');
      }
      
      return await NFTService.transferNFT(id, to, context.user.id);
    },

    // Collection mutations
    createCollection: async (parent, { input }, context) => {
      if (!context.user) {
        throw new AuthenticationError('You must be logged in');
      }
      return await CollectionService.createCollection(context.user.id, input);
    },

    updateCollection: async (parent, { id, input }, context) => {
      if (!context.user) {
        throw new AuthenticationError('You must be logged in');
      }
      
      const collection = await CollectionService.getCollectionById(id);
      if (collection.creator.id !== context.user.id) {
        throw new ForbiddenError('You can only update your own collections');
      }
      
      return await CollectionService.updateCollection(id, input);
    },

    addNFTToCollection: async (parent, { collectionId, nftId }, context) => {
      if (!context.user) {
        throw new AuthenticationError('You must be logged in');
      }
      
      const collection = await CollectionService.getCollectionById(collectionId);
      if (collection.creator.id !== context.user.id) {
        throw new ForbiddenError('You can only add NFTs to your own collections');
      }
      
      return await CollectionService.addNFTToCollection(collectionId, nftId);
    },

    // Auction mutations
    createAuction: async (parent, { input }, context) => {
      if (!context.user) {
        throw new AuthenticationError('You must be logged in');
      }
      
      const nft = await NFTService.getNFTById(input.nftId);
      if (nft.owner.id !== context.user.id) {
        throw new ForbiddenError('You can only create auctions for NFTs you own');
      }
      
      return await AuctionService.createAuction(context.user.id, input);
    },

    placeBid: async (parent, { auctionId, amount }, context) => {
      if (!context.user) {
        throw new AuthenticationError('You must be logged in');
      }
      
      const auction = await AuctionService.getAuctionById(auctionId);
      if (auction.seller.id === context.user.id) {
        throw new UserInputError('You cannot bid on your own auction');
      }
      
      if (amount <= auction.currentBid) {
        throw new UserInputError('Bid amount must be higher than current bid');
      }
      
      return await AuctionService.placeBid(auctionId, context.user.id, amount);
    },

    endAuction: async (parent, { auctionId }, context) => {
      if (!context.user) {
        throw new AuthenticationError('You must be logged in');
      }
      
      const auction = await AuctionService.getAuctionById(auctionId);
      if (auction.seller.id !== context.user.id) {
        throw new ForbiddenError('You can only end your own auctions');
      }
      
      return await AuctionService.endAuction(auctionId);
    },

    cancelAuction: async (parent, { auctionId }, context) => {
      if (!context.user) {
        throw new AuthenticationError('You must be logged in');
      }
      
      const auction = await AuctionService.getAuctionById(auctionId);
      if (auction.seller.id !== context.user.id) {
        throw new ForbiddenError('You can only cancel your own auctions');
      }
      
      return await AuctionService.cancelAuction(auctionId);
    },

    // Marketplace mutations
    createListing: async (parent, { input }, context) => {
      if (!context.user) {
        throw new AuthenticationError('You must be logged in');
      }
      
      const nft = await NFTService.getNFTById(input.nftId);
      if (nft.owner.id !== context.user.id) {
        throw new ForbiddenError('You can only list NFTs you own');
      }
      
      return await MarketplaceService.createListing(context.user.id, input);
    },

    updateListing: async (parent, { id, input }, context) => {
      if (!context.user) {
        throw new AuthenticationError('You must be logged in');
      }
      
      const listing = await MarketplaceService.getListingById(id);
      if (listing.seller.id !== context.user.id) {
        throw new ForbiddenError('You can only update your own listings');
      }
      
      return await MarketplaceService.updateListing(id, input);
    },

    cancelListing: async (parent, { id }, context) => {
      if (!context.user) {
        throw new AuthenticationError('You must be logged in');
      }
      
      const listing = await MarketplaceService.getListingById(id);
      if (listing.seller.id !== context.user.id) {
        throw new ForbiddenError('You can only cancel your own listings');
      }
      
      return await MarketplaceService.cancelListing(id);
    },

    buyNFT: async (parent, { listingId }, context) => {
      if (!context.user) {
        throw new AuthenticationError('You must be logged in');
      }
      
      const listing = await MarketplaceService.getListingById(listingId);
      if (listing.seller.id === context.user.id) {
        throw new UserInputError('You cannot buy your own listing');
      }
      
      return await MarketplaceService.buyNFT(listingId, context.user.id);
    },

    createOffer: async (parent, { input }, context) => {
      if (!context.user) {
        throw new AuthenticationError('You must be logged in');
      }
      
      const nft = await NFTService.getNFTById(input.nftId);
      if (nft.owner.id === context.user.id) {
        throw new UserInputError('You cannot make offers on your own NFTs');
      }
      
      return await MarketplaceService.createOffer(context.user.id, input);
    },

    acceptOffer: async (parent, { offerId }, context) => {
      if (!context.user) {
        throw new AuthenticationError('You must be logged in');
      }
      
      const offer = await MarketplaceService.getOfferById(offerId);
      const nft = await NFTService.getNFTById(offer.nftId);
      
      if (nft.owner.id !== context.user.id) {
        throw new ForbiddenError('You can only accept offers on NFTs you own');
      }
      
      return await MarketplaceService.acceptOffer(offerId, context.user.id);
    },

    cancelOffer: async (parent, { offerId }, context) => {
      if (!context.user) {
        throw new AuthenticationError('You must be logged in');
      }
      
      const offer = await MarketplaceService.getOfferById(offerId);
      if (offer.offerer.id !== context.user.id) {
        throw new ForbiddenError('You can only cancel your own offers');
      }
      
      return await MarketplaceService.cancelOffer(offerId);
    },

    // Airdrop mutations
    createAirdrop: async (parent, { input }, context) => {
      if (!context.user) {
        throw new AuthenticationError('You must be logged in');
      }
      
      const nft = await NFTService.getNFTById(input.nftId);
      if (nft.owner.id !== context.user.id) {
        throw new ForbiddenError('You can only create airdrops for NFTs you own');
      }
      
      if (input.recipients.length !== input.quantities.length) {
        throw new UserInputError('Recipients and quantities arrays must have the same length');
      }
      
      return await NFTService.createAirdrop(context.user.id, input);
    },

    claimAirdrop: async (parent, { airdropId }, context) => {
      if (!context.user) {
        throw new AuthenticationError('You must be logged in');
      }
      
      return await NFTService.claimAirdrop(airdropId, context.user.id);
    }
  },

  // Field resolvers
  User: {
    nfts: async (parent, args, context) => {
      return await NFTService.getNFTsByCreator(parent.id);
    },
    
    collections: async (parent, args, context) => {
      return await CollectionService.getCollectionsByCreator(parent.id);
    },
    
    stats: async (parent, args, context) => {
      return await AnalyticsService.getUserAnalytics(parent.id);
    }
  },

  NFT: {
    creator: async (parent, args, context) => {
      return await UserService.getUserById(parent.creatorId);
    },
    
    owner: async (parent, args, context) => {
      return await UserService.getUserById(parent.ownerId);
    },
    
    collection: async (parent, args, context) => {
      if (!parent.collectionId) return null;
      return await CollectionService.getCollectionById(parent.collectionId);
    },
    
    listings: async (parent, args, context) => {
      return await MarketplaceService.getListingsByNFT(parent.id);
    },
    
    auctions: async (parent, args, context) => {
      return await AuctionService.getAuctionsByNFT(parent.id);
    },
    
    offers: async (parent, args, context) => {
      return await MarketplaceService.getOffersByNFT(parent.id);
    }
  },

  Auction: {
    nft: async (parent, args, context) => {
      return await NFTService.getNFTById(parent.nftId);
    },
    
    seller: async (parent, args, context) => {
      return await UserService.getUserById(parent.sellerId);
    },
    
    highestBidder: async (parent, args, context) => {
      if (!parent.highestBidderId) return null;
      return await UserService.getUserById(parent.highestBidderId);
    },
    
    bids: async (parent, args, context) => {
      return await AuctionService.getBidsByAuction(parent.id);
    }
  },

  Bid: {
    auction: async (parent, args, context) => {
      return await AuctionService.getAuctionById(parent.auctionId);
    },
    
    bidder: async (parent, args, context) => {
      return await UserService.getUserById(parent.bidderId);
    }
  },

  Listing: {
    nft: async (parent, args, context) => {
      return await NFTService.getNFTById(parent.nftId);
    },
    
    seller: async (parent, args, context) => {
      return await UserService.getUserById(parent.sellerId);
    }
  },

  Offer: {
    nft: async (parent, args, context) => {
      return await NFTService.getNFTById(parent.nftId);
    },
    
    offerer: async (parent, args, context) => {
      return await UserService.getUserById(parent.offererId);
    }
  },

  Collection: {
    creator: async (parent, args, context) => {
      return await UserService.getUserById(parent.creatorId);
    },
    
    nfts: async (parent, args, context) => {
      return await NFTService.getNFTsByCollection(parent.id);
    },
    
    stats: async (parent, args, context) => {
      return await AnalyticsService.getCollectionAnalytics(parent.id);
    }
  },

  Transaction: {
    from: async (parent, args, context) => {
      return await UserService.getUserById(parent.fromId);
    },
    
    to: async (parent, args, context) => {
      return await UserService.getUserById(parent.toId);
    },
    
    nft: async (parent, args, context) => {
      if (!parent.nftId) return null;
      return await NFTService.getNFTById(parent.nftId);
    }
  },

  Airdrop: {
    nft: async (parent, args, context) => {
      return await NFTService.getNFTById(parent.nftId);
    },
    
    creator: async (parent, args, context) => {
      return await UserService.getUserById(parent.creatorId);
    }
  }
};

module.exports = { resolvers };
