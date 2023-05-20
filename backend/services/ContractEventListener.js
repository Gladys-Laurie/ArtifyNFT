// Smart contract event listeners
const { ethers } = require('ethers');
const { NFT, Auction } = require('../models');

class ContractEventListener {
  constructor(provider, contractAddresses) {
    this.provider = provider;
    this.contractAddresses = contractAddresses;
    this.listeners = new Map();
  }

  async initialize() {
    // ArtifyNFT contract events
    const artifyNFT = new ethers.Contract(
      this.contractAddresses.artifyNFT,
      [
        'event Transfer(address indexed from, address indexed to, uint256 indexed tokenId)',
        'event Mint(address indexed to, uint256 indexed tokenId, string tokenURI)'
      ],
      this.provider
    );

    // Listen for NFT transfers
    artifyNFT.on('Transfer', async (from, to, tokenId) => {
      console.log(`NFT ${tokenId} transferred from ${from} to ${to}`);
      await this.handleNFTTransfer(tokenId, from, to);
    });

    // Listen for new mints
    artifyNFT.on('Mint', async (to, tokenId, tokenURI) => {
      console.log(`New NFT ${tokenId} minted to ${to}`);
      await this.handleNFTMint(tokenId, to, tokenURI);
    });

    // Auction contract events
    const auction = new ethers.Contract(
      this.contractAddresses.auction,
      [
        'event AuctionCreated(uint256 indexed auctionId, uint256 indexed tokenId, uint256 startingPrice)',
        'event BidPlaced(uint256 indexed auctionId, address indexed bidder, uint256 amount)',
        'event AuctionEnded(uint256 indexed auctionId, address indexed winner, uint256 finalPrice)'
      ],
      this.provider
    );

    // Listen for auction events
    auction.on('AuctionCreated', async (auctionId, tokenId, startingPrice) => {
      console.log(`Auction ${auctionId} created for token ${tokenId}`);
      await this.handleAuctionCreated(auctionId, tokenId, startingPrice);
    });

    auction.on('BidPlaced', async (auctionId, bidder, amount) => {
      console.log(`Bid placed on auction ${auctionId} by ${bidder}`);
      await this.handleBidPlaced(auctionId, bidder, amount);
    });

    auction.on('AuctionEnded', async (auctionId, winner, finalPrice) => {
      console.log(`Auction ${auctionId} ended with winner ${winner}`);
      await this.handleAuctionEnded(auctionId, winner, finalPrice);
    });
  }

  async handleNFTTransfer(tokenId, from, to) {
    try {
      await NFT.findOneAndUpdate(
        { tokenId: tokenId.toString() },
        { owner: to, updatedAt: new Date() }
      );
    } catch (error) {
      console.error('Error handling NFT transfer:', error);
    }
  }

  async handleNFTMint(tokenId, to, tokenURI) {
    try {
      // Fetch metadata from tokenURI
      const response = await fetch(tokenURI);
      const metadata = await response.json();
      
      const nft = new NFT({
        tokenId: tokenId.toString(),
        contractAddress: this.contractAddresses.artifyNFT,
        owner: to,
        metadata,
        createdAt: new Date()
      });
      
      await nft.save();
    } catch (error) {
      console.error('Error handling NFT mint:', error);
    }
  }

  async handleAuctionCreated(auctionId, tokenId, startingPrice) {
    try {
      const auction = new Auction({
        auctionId: auctionId.toString(),
        tokenId: tokenId.toString(),
        startingPrice: ethers.utils.formatEther(startingPrice),
        status: 'active',
        createdAt: new Date()
      });
      
      await auction.save();
    } catch (error) {
      console.error('Error handling auction creation:', error);
    }
  }

  async handleBidPlaced(auctionId, bidder, amount) {
    try {
      await Auction.findOneAndUpdate(
        { auctionId: auctionId.toString() },
        {
          currentBid: ethers.utils.formatEther(amount),
          highestBidder: bidder,
          : {
            bids: {
              bidder,
              amount: ethers.utils.formatEther(amount),
              timestamp: new Date()
            }
          }
        }
      );
    } catch (error) {
      console.error('Error handling bid placement:', error);
    }
  }

  async handleAuctionEnded(auctionId, winner, finalPrice) {
    try {
      await Auction.findOneAndUpdate(
        { auctionId: auctionId.toString() },
        {
          status: 'ended',
          winner,
          finalPrice: ethers.utils.formatEther(finalPrice),
          endedAt: new Date()
        }
      );
    } catch (error) {
      console.error('Error handling auction end:', error);
    }
  }
}

module.exports = ContractEventListener;
