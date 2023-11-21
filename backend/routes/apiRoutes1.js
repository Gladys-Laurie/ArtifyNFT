// API route handler - Part 1
const express = require('express');
const router1 = express.Router();

router1.get('/api/v1/status', (req, res) => {
  res.json({ status: 'ok', version: '1' });
});

router1.get('/api/v1/health', (req, res) => {
  res.json({ health: 'good', timestamp: new Date() });
});

module.exports = router1;
