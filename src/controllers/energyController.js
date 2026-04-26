const { energy } = require("../data/store");
const { createCrudController } = require("../utils/crudController");

const energyController = createCrudController(energy, "energy", [
    "zone", "consumption", "peakLoad", "status"
]);

module.exports = {
    getAllEnergy: energyController.getAll,
    getEnergyById: energyController.getById,
    createEnergy: energyController.create,
    updateEnergy: energyController.update,
    deleteEnergy: energyController.delete
};
