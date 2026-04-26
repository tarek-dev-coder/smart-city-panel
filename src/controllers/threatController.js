const { threats } = require("../data/store");
const { createCrudController } = require("../utils/crudController");
const { nextId } = require("../utils/crud");
const { runPythonModel } = require("../utils/pythonModel");

const VALID_LEVELS = ["critical", "high", "medium"];

async function classifyThreatPayload(payload) {
    return runPythonModel("threat", payload);
}

function getAllThreats(req, res) {
    const { level, type } = req.query;
    let result = threats;

    if (level) {
        result = result.filter((item) => item.level === String(level).toLowerCase());
    }
    if (type) {
        result = result.filter((item) => item.type === String(type).toLowerCase());
    }

    res.json(result);
}

const threatController = createCrudController(threats, "threat");

function createThreat(req, res) {
    const { type, frequency, source, description = "", timestamp } = req.body;

    classifyThreatPayload({ type, frequency, source, description })
        .then(({ level, suggestion, anomalyDetected = false }) => {
            const record = {
                id: nextId(threats),
                type: String(type).toLowerCase(),
                level,
                source: String(source).toLowerCase(),
                frequency: Number(frequency),
                description,
                timestamp: timestamp || new Date().toISOString(),
                suggestion,
                anomalyDetected
            };

            threats.push(record);
            res.status(201).json({ message: "Threat created successfully", data: record });
        })
        .catch((error) => {
            res.status(error.statusCode || 400).json({
                error: error.statusCode === 500 ? "AI Processing Error" : "Bad Request",
                message: error.message
            });
        });
}

async function classifyThreat(req, res) {
    try {
        const result = await classifyThreatPayload(req.body || {});
        res.json(result);
    } catch (error) {
        res.status(error.statusCode || 400).json({
            error: error.statusCode === 500 ? "AI Processing Error" : "Bad Request",
            message: error.message
        });
    }
}

module.exports = { 
    classifyThreat, 
    createThreat, 
    getAllThreats, 
    getThreatById: threatController.getById, 
    updateThreat: threatController.update, 
    deleteThreat: threatController.delete 
};
