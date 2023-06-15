// Contract interaction service
const { ethers } = require('ethers');

class ContractInteractionService {
  constructor(provider, contractAddresses, abis) {
    this.provider = provider;
    this.contracts = {};
    
    // Initialize contracts
    this.contracts.artifyNFT = new ethers.Contract(
      contractAddresses.artifyNFT,
      abis.artifyNFT,
      provider
    );
    
    this.contracts.auction = new ethers.Contract(
      contractAddresses.auction,
      abis.auction,
      provider
    );
    
    this.contracts.marketplace = new ethers.Contract(
      contractAddresses.marketplace,
      abis.marketplace,
      provider
    );
  }

  async mintNFT(to, tokenURI, signer) {
    const contract = this.contracts.artifyNFT.connect(signer);
    const tx = await contract.mint(to, tokenURI);
    return await tx.wait();
  }

  async createAuction(tokenId, startingPrice, startTime, endTime, signer) {
    const contract = this.contracts.auction.connect(signer);
    const tx = await contract.createAuction(
      tokenId,
      ethers.utils.parseEther(startingPrice.toString()),
      startTime,
      endTime
    );
    return await tx.wait();
  }

  async placeBid(auctionId, bidAmount, signer) {
    const contract = this.contracts.auction.connect(signer);
    const tx = await contract.placeBid(auctionId, {
      value: ethers.utils.parseEther(bidAmount.toString())
    });
    return await tx.wait();
  }

  async listNFT(tokenId, price, signer) {
    const contract = this.contracts.marketplace.connect(signer);
    const tx = await contract.listNFT(
      tokenId,
      ethers.utils.parseEther(price.toString())
    );
    return await tx.wait();
  }

  async buyNFT(tokenId, price, signer) {
    const contract = this.contracts.marketplace.connect(signer);
    const tx = await contract.buyNFT(tokenId, {
      value: ethers.utils.parseEther(price.toString())
    });
    return await tx.wait();
  }

  async getNFTDetails(tokenId) {
    const contract = this.contracts.artifyNFT;
    const [owner, tokenURI] = await Promise.all([
      contract.ownerOf(tokenId),
      contract.tokenURI(tokenId)
    ]);
    
    return { owner, tokenURI };
  }

  async getAuctionDetails(auctionId) {
    const contract = this.contracts.auction;
    return await contract.auctions(auctionId);
  }
}

module.exports = ContractInteractionService;
