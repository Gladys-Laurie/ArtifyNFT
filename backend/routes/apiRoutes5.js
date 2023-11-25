// API route handler - Part 5
const express = require('express');
const router5 = express.Router();

router5.get('/api/v5/status', (req, res) => {
  res.json({ status: 'ok', version: '5' });
});

router5.get('/api/v5/health', (req, res) => {
  res.json({ health: 'good', timestamp: new Date() });
});

module.exports = router5;
