const express = require("express");

const { classifyThreat } = require("../controllers/threatController");

const router = express.Router();

router.get("/", (req, res) => {
    res.json({
        message: "Use POST with JSON to classify a threat",
        method: {
            post: "/api/classify-threat"
        },
        requiredFields: {
            type: "string",
            source: "string",
            frequency: "non-negative integer",
            description: "string (optional)"
        }
    });
});

router.post("/", classifyThreat);

module.exports = router;
