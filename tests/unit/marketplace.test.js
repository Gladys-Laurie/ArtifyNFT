// Unit tests for smart contracts
const { expect } = require('chai');
const { ethers } = require('hardhat');

describe('Marketplace Contract', function () {
  let marketplace;
  let artifyNFT;
  let owner;
  let seller;
  let buyer;

  beforeEach(async function () {
    [owner, seller, buyer] = await ethers.getSigners();
    
    const ArtifyNFT = await ethers.getContractFactory('ArtifyNFT');
    artifyNFT = await ArtifyNFT.deploy();
    
    const Marketplace = await ethers.getContractFactory('Marketplace');
    marketplace = await Marketplace.deploy(artifyNFT.address);
  });

  describe('Listing NFTs', function () {
    it('Should allow NFT owner to list for sale', async function () {
      await artifyNFT.mint(seller.address, 'https://example.com/metadata.json');
      await artifyNFT.connect(seller).approve(marketplace.address, 1);
      
      await marketplace.connect(seller).listNFT(1, ethers.utils.parseEther('1.0'));
      
      const listing = await marketplace.listings(1);
      expect(listing.seller).to.equal(seller.address);
      expect(listing.price).to.equal(ethers.utils.parseEther('1.0'));
    });
  });
});
