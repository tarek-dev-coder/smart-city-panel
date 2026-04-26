const express = require('express');
const router = express.Router();

const {
    getAllSecurity,
    getSecurityById,
    createSecurity,
    updateSecurity,
    deleteSecurity
} = require('../controllers/securityController');

// GET all
router.get('/', getAllSecurity);

// GET by ID
router.get('/:id', getSecurityById);

// POST - Create new
router.post('/', createSecurity);
router.put('/:id', updateSecurity);
router.delete('/:id', deleteSecurity);


module.exports = router;
