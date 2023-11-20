// GraphQL subscriptions for real-time updates
const { PubSub } = require('graphql-subscriptions');

const pubsub = new PubSub();

const subscriptionResolvers = {
  Subscription: {
    nftCreated: {
      subscribe: () => pubsub.asyncIterator(['NFT_CREATED'])
    },
    
    bidPlaced: {
      subscribe: () => pubsub.asyncIterator(['BID_PLACED'])
    },
    
    auctionEnded: {
      subscribe: () => pubsub.asyncIterator(['AUCTION_ENDED'])
    },
    
    priceUpdated: {
      subscribe: () => pubsub.asyncIterator(['PRICE_UPDATED'])
    }
  }
};

// Helper functions to publish events
const publishNFTCreated = (nft) => {
  pubsub.publish('NFT_CREATED', { nftCreated: nft });
};

const publishBidPlaced = (bid) => {
  pubsub.publish('BID_PLACED', { bidPlaced: bid });
};

const publishAuctionEnded = (auction) => {
  pubsub.publish('AUCTION_ENDED', { auctionEnded: auction });
};

const publishPriceUpdated = (priceUpdate) => {
  pubsub.publish('PRICE_UPDATED', { priceUpdated: priceUpdate });
};

module.exports = {
  subscriptionResolvers,
  publishNFTCreated,
  publishBidPlaced,
  publishAuctionEnded,
  publishPriceUpdated
};
