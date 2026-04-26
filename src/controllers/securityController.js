const { security } = require("../data/store");
const { createCrudController } = require("../utils/crudController");

const securityController = createCrudController(security, "security", [
    "zone", "alerts", "status", "cameraCount", "threatLevel"
]);

module.exports = {
    getAllSecurity: securityController.getAll,
    getSecurityById: securityController.getById,
    createSecurity: securityController.create,
    updateSecurity: securityController.update,
    deleteSecurity: securityController.delete
};
