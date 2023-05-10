#!/bin/bash
# Deployment script for ArtifyNFT contracts

set -e

echo "Starting ArtifyNFT deployment..."

# Check if .env file exists
if [ ! -f .env ]; then
    echo "Error: .env file not found. Please create one with your configuration."
    exit 1
fi

# Load environment variables
source .env

# Compile contracts
echo "Compiling smart contracts..."
npx hardhat compile

# Run tests
echo "Running tests..."
npx hardhat test

# Deploy to network
echo "Deploying to ..."
npx hardhat run scripts/deploy.js --network 

echo "Deployment completed successfully!"
echo "Contract addresses saved to deployments/.json"
