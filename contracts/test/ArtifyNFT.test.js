// Smart contract tests for ArtifyNFT
const { expect } = require('chai');
const { ethers } = require('hardhat');

describe('ArtifyNFT', function () {
  let artifyNFT;
  let owner;
  let addr1;
  let addr2;

  beforeEach(async function () {
    [owner, addr1, addr2] = await ethers.getSigners();
    const ArtifyNFT = await ethers.getContractFactory('ArtifyNFT');
    artifyNFT = await ArtifyNFT.deploy();
    await artifyNFT.deployed();
  });

  describe('Minting', function () {
    it('Should mint NFT to specified address', async function () {
      await artifyNFT.mint(addr1.address, 'https://example.com/metadata.json');
      expect(await artifyNFT.ownerOf(1)).to.equal(addr1.address);
    });

    it('Should increment token ID correctly', async function () {
      await artifyNFT.mint(addr1.address, 'https://example.com/metadata1.json');
      await artifyNFT.mint(addr2.address, 'https://example.com/metadata2.json');
      expect(await artifyNFT.ownerOf(1)).to.equal(addr1.address);
      expect(await artifyNFT.ownerOf(2)).to.equal(addr2.address);
    });
  });
});
