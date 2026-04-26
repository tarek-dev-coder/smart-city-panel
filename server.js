const express = require("express");
const path = require("path");

const logger = require("./src/middleware/logger");
const requireAdminQuery = require("./src/middleware/requireAdminQuery");

const trafficRoutes = require("./src/routes/trafficRoutes");
const energyRoutes = require("./src/routes/energyRoutes");
const securityRoutes = require("./src/routes/securityRoutes");
const predictTrafficRoutes = require("./src/routes/predictTrafficRoutes");
const classifyThreatRoutes = require("./src/routes/classifyThreatRoutes");
const alertRoutes = require("./src/routes/alertRoutes");
const recommendationRoutes = require("./src/routes/recommendationRoutes");
const threatRoutes = require("./src/routes/threatRoutes");

function createApp() {
    const app = express();
    const publicDir = path.join(__dirname, "src/public");

    app.use(logger);
    app.use(express.json());
    app.use(express.static(publicDir));

    app.get("/api", (req, res) => {
        res.json({
            message: "Bienvenue dans Smart City API",
            version: "1.0",
            frontend: "/",
            endpoints: {
                traffic: "/api/traffic?admin=true",
                energy: "/api/energy?admin=true",
                security: "/api/security?admin=true",
                predictTraffic: "/api/predict-traffic",
                classifyThreat: "/api/classify-threat",
                alerts: "/api/alerts",
                recommendations: "/api/recommendations",
                threats: "/api/threats"
            }
        });
    });

    app.use("/api/traffic", requireAdminQuery, trafficRoutes);
    app.use("/api/energy", requireAdminQuery, energyRoutes);
    app.use("/api/security", requireAdminQuery, securityRoutes);
    app.use("/api/predict-traffic", predictTrafficRoutes);
    app.use("/api/classify-threat", classifyThreatRoutes);
    app.use("/api/alerts", alertRoutes);
    app.use("/api/recommendations", recommendationRoutes);
    app.use("/api/threats", threatRoutes);

    app.use((req, res) => {
        res.status(404).json({
            error: "Not Found",
            message: `Route ${req.method} ${req.path} does not exist`
        });
    });

    app.use((error, req, res, next) => {
        if (res.headersSent) {
            return next(error);
        }

        res.status(500).json({
            error: "Internal Server Error",
            message: error.message
        });
    });

    return app;
}

const app = createApp();

if (require.main === module) {
    const port = Number(process.env.PORT) || 3000;

    app.listen(port, () => {
        console.log(`Server is running on http://localhost:${port}`);
    });
}

module.exports = app;
module.exports.createApp = createApp;
