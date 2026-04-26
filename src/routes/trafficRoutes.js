const express = require('express');
const router = express.Router();


const {
    getAllTraffic,
    getTrafficAnalytics,
    getTrafficById,
    createTraffic,
    updateTraffic,
    deleteTraffic
} =  require('../controllers/trafficController');




// GET all
router.get('/', getAllTraffic);

// GET analytics
router.get('/analytics', getTrafficAnalytics);

// GET by ID
router.get('/:id', getTrafficById);

// POST - Create new
router.post('/', createTraffic);

// PUT - Update
router.put('/:id', updateTraffic);
 
router.delete('/:id',deleteTraffic );


module.exports = router;
