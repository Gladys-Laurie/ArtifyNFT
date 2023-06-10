const { ethers } = require("hardhat");

async function main() {
  console.log("Starting ArtifyNFT deployment...");

  // Get the contract factories
  const ArtifyNFT = await ethers.getContractFactory("ArtifyNFT");
  const Auction = await ethers.getContractFactory("Auction");
  const Marketplace = await ethers.getContractFactory("Marketplace");
  const Airdrop = await ethers.getContractFactory("Airdrop");

  // Get the deployer account
  const [deployer] = await ethers.getSigners();
  console.log("Deploying contracts with account:", deployer.address);
  console.log("Account balance:", (await deployer.getBalance()).toString());

  // Contract configuration
  const contractName = "ArtifyNFT";
  const contractSymbol = "ARTIFY";
  const baseTokenURI = "https://api.artifynft.com/metadata/";
  const contractURI = "https://api.artifynft.com/contract-metadata";
  const platformFeeRecipient = deployer.address; // In production, use a dedicated fee recipient

  // Deploy ArtifyNFT contract
  console.log("\nDeploying ArtifyNFT contract...");
  const artifyNFT = await ArtifyNFT.deploy(
    contractName,
    contractSymbol,
    baseTokenURI,
    contractURI,
    platformFeeRecipient
  );
  await artifyNFT.deployed();
  console.log("ArtifyNFT deployed to:", artifyNFT.address);

  // Deploy Auction contract
  console.log("\nDeploying Auction contract...");
  const auction = await Auction.deploy(platformFeeRecipient);
  await auction.deployed();
  console.log("Auction deployed to:", auction.address);

  // Deploy Marketplace contract
  console.log("\nDeploying Marketplace contract...");
  const marketplace = await Marketplace.deploy(platformFeeRecipient);
  await marketplace.deployed();
  console.log("Marketplace deployed to:", marketplace.address);

  // Deploy Airdrop contract
  console.log("\nDeploying Airdrop contract...");
  const airdrop = await Airdrop.deploy(platformFeeRecipient);
  await airdrop.deployed();
  console.log("Airdrop deployed to:", airdrop.address);

  // Verify contracts on Etherscan (if not on local network)
  if (network.name !== "hardhat" && network.name !== "localhost") {
    console.log("\nWaiting for block confirmations...");
    await artifyNFT.deployTransaction.wait(6);
    await auction.deployTransaction.wait(6);
    await marketplace.deployTransaction.wait(6);
    await airdrop.deployTransaction.wait(6);

    console.log("\nVerifying contracts on Etherscan...");
    try {
      await hre.run("verify:verify", {
        address: artifyNFT.address,
        constructorArguments: [
          contractName,
          contractSymbol,
          baseTokenURI,
          contractURI,
          platformFeeRecipient
        ],
      });
      console.log("ArtifyNFT verified on Etherscan");
    } catch (error) {
      console.log("ArtifyNFT verification failed:", error.message);
    }

    try {
      await hre.run("verify:verify", {
        address: auction.address,
        constructorArguments: [platformFeeRecipient],
      });
      console.log("Auction verified on Etherscan");
    } catch (error) {
      console.log("Auction verification failed:", error.message);
    }

    try {
      await hre.run("verify:verify", {
        address: marketplace.address,
        constructorArguments: [platformFeeRecipient],
      });
      console.log("Marketplace verified on Etherscan");
    } catch (error) {
      console.log("Marketplace verification failed:", error.message);
    }

    try {
      await hre.run("verify:verify", {
        address: airdrop.address,
        constructorArguments: [platformFeeRecipient],
      });
      console.log("Airdrop verified on Etherscan");
    } catch (error) {
      console.log("Airdrop verification failed:", error.message);
    }
  }

  // Save deployment information
  const deploymentInfo = {
    network: network.name,
    chainId: network.config.chainId,
    deployer: deployer.address,
    contracts: {
      ArtifyNFT: {
        address: artifyNFT.address,
        transactionHash: artifyNFT.deployTransaction.hash,
        blockNumber: artifyNFT.deployTransaction.blockNumber,
      },
      Auction: {
        address: auction.address,
        transactionHash: auction.deployTransaction.hash,
        blockNumber: auction.deployTransaction.blockNumber,
      },
      Marketplace: {
        address: marketplace.address,
        transactionHash: marketplace.deployTransaction.hash,
        blockNumber: marketplace.deployTransaction.blockNumber,
      },
      Airdrop: {
        address: airdrop.address,
        transactionHash: airdrop.deployTransaction.hash,
        blockNumber: airdrop.deployTransaction.blockNumber,
      },
    },
    configuration: {
      contractName,
      contractSymbol,
      baseTokenURI,
      contractURI,
      platformFeeRecipient,
    },
    timestamp: new Date().toISOString(),
  };

  // Write deployment info to file
  const fs = require("fs");
  const path = require("path");
  const deploymentDir = path.join(__dirname, "../deployments");
  
  if (!fs.existsSync(deploymentDir)) {
    fs.mkdirSync(deploymentDir, { recursive: true });
  }

  const deploymentFile = path.join(deploymentDir, `${network.name}-${Date.now()}.json`);
  fs.writeFileSync(deploymentFile, JSON.stringify(deploymentInfo, null, 2));
  console.log(`\nDeployment info saved to: ${deploymentFile}`);

  // Display summary
  console.log("\n" + "=".repeat(50));
  console.log("DEPLOYMENT SUMMARY");
  console.log("=".repeat(50));
  console.log(`Network: ${network.name}`);
  console.log(`Chain ID: ${network.config.chainId}`);
  console.log(`Deployer: ${deployer.address}`);
  console.log("\nContract Addresses:");
  console.log(`ArtifyNFT: ${artifyNFT.address}`);
  console.log(`Auction: ${auction.address}`);
  console.log(`Marketplace: ${marketplace.address}`);
  console.log(`Airdrop: ${airdrop.address}`);
  console.log("=".repeat(50));

  // Test basic functionality
  console.log("\nTesting basic functionality...");
  
  try {
    // Test ArtifyNFT
    const name = await artifyNFT.name();
    const symbol = await artifyNFT.symbol();
    const totalSupply = await artifyNFT.totalSupply();
    console.log(`ArtifyNFT - Name: ${name}, Symbol: ${symbol}, Total Supply: ${totalSupply}`);

    // Test Auction
    const currentAuctionId = await auction.getCurrentAuctionId();
    console.log(`Auction - Current Auction ID: ${currentAuctionId}`);

    // Test Marketplace
    const platformFee = await marketplace.platformFeePercentage();
    console.log(`Marketplace - Platform Fee: ${platformFee} basis points`);

    // Test Airdrop
    const airdropFee = await airdrop.platformFeePercentage();
    console.log(`Airdrop - Platform Fee: ${airdropFee} basis points`);

    console.log("✅ All contracts deployed and tested successfully!");
  } catch (error) {
    console.log("❌ Error testing contracts:", error.message);
  }

  console.log("\nDeployment completed!");
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error("Deployment failed:", error);
    process.exit(1);
  });
