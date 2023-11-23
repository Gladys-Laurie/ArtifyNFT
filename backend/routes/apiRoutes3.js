// API route handler - Part 3
const express = require('express');
const router3 = express.Router();

router3.get('/api/v3/status', (req, res) => {
  res.json({ status: 'ok', version: '3' });
});

router3.get('/api/v3/health', (req, res) => {
  res.json({ health: 'good', timestamp: new Date() });
});

module.exports = router3;
