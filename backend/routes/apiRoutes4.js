// API route handler - Part 4
const express = require('express');
const router4 = express.Router();

router4.get('/api/v4/status', (req, res) => {
  res.json({ status: 'ok', version: '4' });
});

router4.get('/api/v4/health', (req, res) => {
  res.json({ health: 'good', timestamp: new Date() });
});

module.exports = router4;
