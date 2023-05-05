// Auction contract tests
const { expect } = require('chai');
const { ethers } = require('hardhat');

describe('Auction', function () {
  let auction;
  let artifyNFT;
  let owner;
  let bidder1;
  let bidder2;

  beforeEach(async function () {
    [owner, bidder1, bidder2] = await ethers.getSigners();
    
    const ArtifyNFT = await ethers.getContractFactory('ArtifyNFT');
    artifyNFT = await ArtifyNFT.deploy();
    await artifyNFT.deployed();
    
    const Auction = await ethers.getContractFactory('Auction');
    auction = await Auction.deploy(artifyNFT.address);
    await auction.deployed();
  });

  describe('Auction Creation', function () {
    it('Should create auction with correct parameters', async function () {
      await artifyNFT.mint(owner.address, 'https://example.com/metadata.json');
      await artifyNFT.approve(auction.address, 1);
      
      const startTime = Math.floor(Date.now() / 1000) + 3600; // 1 hour from now
      const endTime = startTime + 86400; // 24 hours later
      
      await auction.createAuction(1, ethers.utils.parseEther('1.0'), startTime, endTime);
      
      const auctionData = await auction.auctions(1);
      expect(auctionData.tokenId).to.equal(1);
      expect(auctionData.startingPrice).to.equal(ethers.utils.parseEther('1.0'));
    });
  });
});
