const express = require('express');
const router = express.Router();

const {
    getAllEnergy,
    getEnergyById,
    createEnergy,
    updateEnergy,
    deleteEnergy
} = require('../controllers/energyController');

// GET all
router.get('/', getAllEnergy);

// GET by ID
router.get('/:id', getEnergyById);

// POST - Create new
router.post('/', createEnergy);
router.put('/:id', updateEnergy);
router.delete('/:id', deleteEnergy);

module.exports = router;
