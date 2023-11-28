// API route handler - Part 8
const express = require('express');
const router8 = express.Router();

router8.get('/api/v8/status', (req, res) => {
  res.json({ status: 'ok', version: '8' });
});

router8.get('/api/v8/health', (req, res) => {
  res.json({ health: 'good', timestamp: new Date() });
});

module.exports = router8;
