const express = require("express");
const { runPythonModel } = require("../utils/pythonModel");

const router = express.Router();
const WEATHER_OPTIONS = new Set(["sunny", "cloudy", "rainy", "stormy"]);

function validatePayload(payload) {
    if (!payload || typeof payload !== "object" || Array.isArray(payload)) {
        throw new Error("Request body must be JSON with hour, vehicles, and weather");
    }

    const hour = Number(payload.hour);
    const vehicles = Number(payload.vehicles);
    const weather = String(payload.weather || "").trim().toLowerCase();

    if (!Number.isInteger(hour) || hour < 0 || hour > 23) {
        throw new Error("hour must be an integer between 0 and 23");
    }

    if (!Number.isInteger(vehicles) || vehicles < 0) {
        throw new Error("vehicles must be a non-negative integer");
    }

    if (!WEATHER_OPTIONS.has(weather)) {
        throw new Error(`weather must be one of ${Array.from(WEATHER_OPTIONS).join(", ")}`);
    }

    return { hour, vehicles, weather };
}

async function predictAndRespond(payload, res) {
    try {
        const prediction = await runPythonModel("traffic", payload);
        return res.json(prediction);
    } catch (error) {
        if (error.statusCode === 400) {
            return res.status(400).json({ error: "Bad Request", message: error.message });
        }

        return res.status(500).json({
            error: "Prediction failed",
            message: error.message
        });
    }
}

router.get("/", async (req, res) => {
    const hasQueryPayload = ["hour", "vehicles", "weather"].some((field) => field in req.query);

    if (!hasQueryPayload) {
        return res.json({
            message: "Use GET with query params or POST with JSON to predict traffic",
            method: {
                get: "/api/predict-traffic?hour=8&vehicles=120&weather=cloudy",
                post: "/api/predict-traffic"
            },
            requiredFields: {
                hour: "integer from 0 to 23",
                vehicles: "non-negative integer",
                weather: Array.from(WEATHER_OPTIONS)
            }
        });
    }

    let payload;

    try {
        payload = validatePayload(req.query);
    } catch (error) {
        return res.status(400).json({ error: "Bad Request", message: error.message });
    }

    return predictAndRespond(payload, res);
});

router.post("/", async (req, res) => {
    let payload;

    try {
        payload = validatePayload(req.body);
    } catch (error) {
        return res.status(400).json({ error: "Bad Request", message: error.message });
    }

    return predictAndRespond(payload, res);
});

module.exports = router;
