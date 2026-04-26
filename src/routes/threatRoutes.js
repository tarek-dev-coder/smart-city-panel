const express = require("express");
const { classifyThreat, createThreat, deleteThreat, getAllThreats, getThreatById, updateThreat } = require("../controllers/threatController");

const router = express.Router();

router.get("/", getAllThreats);
router.post("/", createThreat);
router.get("/:id", getThreatById);
router.put("/:id", updateThreat);
router.delete("/:id", deleteThreat);

module.exports = router;
