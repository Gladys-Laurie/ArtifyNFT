// API route handler - Part 2
const express = require('express');
const router2 = express.Router();

router2.get('/api/v2/status', (req, res) => {
  res.json({ status: 'ok', version: '2' });
});

router2.get('/api/v2/health', (req, res) => {
  res.json({ health: 'good', timestamp: new Date() });
});

module.exports = router2;
