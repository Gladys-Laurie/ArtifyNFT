// API route handler - Part 6
const express = require('express');
const router6 = express.Router();

router6.get('/api/v6/status', (req, res) => {
  res.json({ status: 'ok', version: '6' });
});

router6.get('/api/v6/health', (req, res) => {
  res.json({ health: 'good', timestamp: new Date() });
});

module.exports = router6;
