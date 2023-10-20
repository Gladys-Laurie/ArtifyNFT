// NFT routes for API endpoints
const express = require('express');
const router = express.Router();
const NFTService = require('../services/NFTService');
const authMiddleware = require('../middleware/auth');

// Get all NFTs with pagination
router.get('/', async (req, res) => {
  try {
    const { page = 1, limit = 20, category, sortBy = 'createdAt', sortOrder = 'desc' } = req.query;
    
    const filters = {};
    if (category) filters.category = category;
    
    const nfts = await NFTService.getNFTs({
      page: parseInt(page),
      limit: parseInt(limit),
      filters,
      sortBy,
      sortOrder
    });
    
    res.json({
      success: true,
      data: nfts,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total: nfts.total
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// Get NFT by ID
router.get('/:id', async (req, res) => {
  try {
    const nft = await NFTService.getNFTById(req.params.id);
    if (!nft) {
      return res.status(404).json({
        success: false,
        error: 'NFT not found'
      });
    }
    
    res.json({
      success: true,
      data: nft
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// Create new NFT (requires authentication)
router.post('/', authMiddleware, async (req, res) => {
  try {
    const nftData = {
      ...req.body,
      creatorId: req.user.id
    };
    
    const nft = await NFTService.createNFT(nftData);
    
    res.status(201).json({
      success: true,
      data: nft
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      error: error.message
    });
  }
});

module.exports = router;
