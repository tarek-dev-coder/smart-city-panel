const express = require('express');
const router = express.Router();
const { getRecommendations } = require('../controllers/recommendationController');

// GET /api/recommendations - Get AI-based recommendations
router.get('/', getRecommendations);

module.exports = router;
