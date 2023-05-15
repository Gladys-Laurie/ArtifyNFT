#!/bin/bash
# Contract verification script

set -e

echo "Verifying ArtifyNFT contracts..."

# Load environment variables
source .env

# Verify ArtifyNFT contract
echo "Verifying ArtifyNFT contract..."
npx hardhat verify --network  

# Verify Auction contract
echo "Verifying Auction contract..."
npx hardhat verify --network   ""

# Verify Marketplace contract
echo "Verifying Marketplace contract..."
npx hardhat verify --network   ""

# Verify Airdrop contract
echo "Verifying Airdrop contract..."
npx hardhat verify --network   ""

echo "All contracts verified successfully!"
