const { energy, traffic } = require("../data/store");

const THRESHOLDS = {
    TRAFFIC_CRITICAL: "Severe Congestion",
    TRAFFIC_HIGH: "Congested",
    ENERGY_HIGH: 1800,
    ENERGY_CRITICAL: 1850
};

function checkTrafficAlerts() {
    return traffic.flatMap((item) => {
        if (item.status === THRESHOLDS.TRAFFIC_CRITICAL) {
            return [{
                id: `ALERT_TRAFFIC_${item.id}`,
                type: "Traffic",
                location: item.area,
                message: `Critical congestion detected at ${item.area}`,
                severity: "Critical",
                timestamp: new Date().toISOString(),
                recommendation: "Activate alternate routes"
            }];
        }

        if (item.status === THRESHOLDS.TRAFFIC_HIGH) {
            return [{
                id: `ALERT_TRAFFIC_${item.id}`,
                type: "Traffic",
                location: item.area,
                message: `High congestion at ${item.area}`,
                severity: "High",
                timestamp: new Date().toISOString(),
                recommendation: "Extend traffic signal duration"
            }];
        }

        return [];
    });
}

function checkEnergyAlerts() {
    return energy.flatMap((item) => {
        if (item.consumption > THRESHOLDS.ENERGY_CRITICAL) {
            return [{
                id: `ALERT_ENERGY_${item.id}`,
                type: "Energy",
                location: item.zone,
                message: `Critical energy usage in ${item.zone}: ${item.consumption} kWh`,
                severity: "Critical",
                timestamp: new Date().toISOString(),
                recommendation: "Implement emergency load shedding"
            }];
        }

        if (item.consumption > THRESHOLDS.ENERGY_HIGH) {
            return [{
                id: `ALERT_ENERGY_${item.id}`,
                type: "Energy",
                location: item.zone,
                message: `High energy usage in ${item.zone}: ${item.consumption} kWh`,
                severity: "High",
                timestamp: new Date().toISOString(),
                recommendation: "Reduce non-essential services"
            }];
        }

        return [];
    });
}

function generateAlerts(req, res) {
    const alerts = [...checkTrafficAlerts(), ...checkEnergyAlerts()];
    res.json({
        timestamp: new Date().toISOString(),
        totalAlerts: alerts.length,
        criticalAlerts: alerts.filter((item) => item.severity === "Critical").length,
        alerts
    });
}

module.exports = { checkEnergyAlerts, checkTrafficAlerts, generateAlerts };
