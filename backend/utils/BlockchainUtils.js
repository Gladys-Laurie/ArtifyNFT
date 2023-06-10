// Blockchain interaction utilities
const { ethers } = require('ethers');

class BlockchainUtils {
  constructor(provider) {
    this.provider = provider;
  }

  async getBlockTimestamp(blockNumber) {
    const block = await this.provider.getBlock(blockNumber);
    return block.timestamp;
  }

  async estimateGasPrice() {
    return await this.provider.getGasPrice();
  }

  async getTransactionReceipt(txHash) {
    return await this.provider.getTransactionReceipt(txHash);
  }

  async waitForTransaction(txHash, confirmations = 1) {
    return await this.provider.waitForTransaction(txHash, confirmations);
  }

  formatEther(wei) {
    return ethers.utils.formatEther(wei);
  }

  parseEther(ether) {
    return ethers.utils.parseEther(ether);
  }
}

module.exports = BlockchainUtils;
