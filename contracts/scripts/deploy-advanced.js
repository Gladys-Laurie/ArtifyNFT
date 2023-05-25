#!/usr/bin/env node
// Advanced deployment script with network configuration
const { ethers } = require('hardhat');
const fs = require('fs');
const path = require('path');

async function main() {
  console.log('Starting ArtifyNFT deployment...');
  
  // Get network info
  const network = await ethers.provider.getNetwork();
  console.log(`Deploying to network: ${network.name} (chainId: ${network.chainId})`);
  
  // Get deployer account
  const [deployer] = await ethers.getSigners();
  console.log(`Deploying contracts with account: ${deployer.address}`);
  
  const balance = await deployer.getBalance();
  console.log(`Account balance: ${ethers.utils.formatEther(balance)} ETH`);
  
  if (balance.lt(ethers.utils.parseEther('0.1'))) {
    throw new Error('Insufficient balance for deployment');
  }
  
  // Deploy ArtifyNFT contract
  console.log('Deploying ArtifyNFT contract...');
  const ArtifyNFT = await ethers.getContractFactory('ArtifyNFT');
  const artifyNFT = await ArtifyNFT.deploy();
  await artifyNFT.deployed();
  console.log(`ArtifyNFT deployed to: ${artifyNFT.address}`);
  
  // Deploy Auction contract
  console.log('Deploying Auction contract...');
  const Auction = await ethers.getContractFactory('Auction');
  const auction = await Auction.deploy(artifyNFT.address);
  await auction.deployed();
  console.log(`Auction deployed to: ${auction.address}`);
  
  // Deploy Marketplace contract
  console.log('Deploying Marketplace contract...');
  const Marketplace = await ethers.getContractFactory('Marketplace');
  const marketplace = await Marketplace.deploy(artifyNFT.address);
  await marketplace.deployed();
  console.log(`Marketplace deployed to: ${marketplace.address}`);
  
  // Deploy Airdrop contract
  console.log('Deploying Airdrop contract...');
  const Airdrop = await ethers.getContractFactory('Airdrop');
  const airdrop = await Airdrop.deploy(artifyNFT.address);
  await airdrop.deployed();
  console.log(`Airdrop deployed to: ${airdrop.address}`);
  
  // Set up contract permissions
  console.log('Setting up contract permissions...');
  await artifyNFT.setApprovalForAll(auction.address, true);
  await artifyNFT.setApprovalForAll(marketplace.address, true);
  await artifyNFT.setApprovalForAll(airdrop.address, true);
  
  // Save deployment info
  const deploymentInfo = {
    network: network.name,
    chainId: network.chainId,
    deployer: deployer.address,
    timestamp: new Date().toISOString(),
    contracts: {
      ArtifyNFT: artifyNFT.address,
      Auction: auction.address,
      Marketplace: marketplace.address,
      Airdrop: airdrop.address
    },
    blockNumber: await ethers.provider.getBlockNumber()
  };
  
  const deploymentsDir = path.join(__dirname, '..', 'deployments');
  if (!fs.existsSync(deploymentsDir)) {
    fs.mkdirSync(deploymentsDir, { recursive: true });
  }
  
  const deploymentFile = path.join(deploymentsDir, `${network.name}.json`);
  fs.writeFileSync(deploymentFile, JSON.stringify(deploymentInfo, null, 2));
  
  console.log(`Deployment info saved to: ${deploymentFile}`);
  console.log('Deployment completed successfully!');
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });
