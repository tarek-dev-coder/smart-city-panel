const { traffic } = require("../data/store");
const { createCrudController } = require("../utils/crudController");

const formatHour = (hour) => `${String(hour).padStart(2, "0")}:00`;

function computeTrafficAnalytics() {
    if (!traffic.length) {
        return null;
    }

    const total = traffic.reduce((sum, item) => sum + item.vehicleCount, 0);
    const peakVehicleCount = Math.max(...traffic.map((item) => item.vehicleCount));
    const peakHours = [...new Set(
        traffic.filter((item) => item.vehicleCount === peakVehicleCount).map((item) => formatHour(item.hour))
    )];

    return {
        averageTraffic: Number((total / traffic.length).toFixed(2)),
        peakHour: peakHours[0],
        peakHours,
        peakVehicleCount,
        insight: peakHours.length === 1
            ? `Most crowded time is ${peakHours[0]}`
            : `Most crowded times are ${peakHours.join(", ")}`
    };
}

function getTrafficAnalytics(req, res) {
    const analytics = computeTrafficAnalytics();
    if (!analytics) {
        return res.status(404).json({ message: "No traffic data available for analytics" });
    }
    res.json(analytics);
}

const trafficController = createCrudController(traffic, "traffic", [
    "roadId", "area", "hour", "vehicleCount", "congestionLevel", "status"
]);

module.exports = { 
    computeTrafficAnalytics, 
    getTrafficAnalytics, 
    getAllTraffic: trafficController.getAll, 
    getTrafficById: trafficController.getById, 
    createTraffic: trafficController.create, 
    updateTraffic: trafficController.update, 
    deleteTraffic: trafficController.delete 
};
