const express = require('express');
const router = express.Router();
const { generateAlerts } = require('../controllers/alertController');

// GET /api/alerts - Get all current alerts
router.get('/', generateAlerts);

module.exports = router;
