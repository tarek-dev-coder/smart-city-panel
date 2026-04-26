const { energy, traffic } = require("../data/store");

function recommendationsEngine(trafficData, energyData) {
    const recommendations = [];
    const hour = new Date().getHours();
    const averageEnergy = energyData.reduce((sum, item) => sum + item.consumption, 0) / energyData.length;
    const criticalTraffic = trafficData.filter((item) => item.status === "Severe Congestion");

    if ((hour >= 7 && hour <= 9) || (hour >= 17 && hour <= 19)) {
        recommendations.push({
            id: "REC_001",
            category: "Traffic",
            priority: "High",
            message: "Peak hours active",
            suggestion: "Avoid peak hours when possible"
        });
    }

    if (averageEnergy > 1500) {
        recommendations.push({
            id: "REC_002",
            category: "Energy",
            priority: "Critical",
            message: "Average energy consumption is high",
            suggestion: "Reduce energy usage in non-essential systems"
        });
    }

    energyData.forEach((item) => {
        if (item.consumption > 1700) {
            recommendations.push({
                id: `REC_ENERGY_${item.id}`,
                category: "Energy",
                priority: "High",
                zone: item.zone,
                message: `${item.zone} has high consumption`,
                suggestion: `${item.zone}: enable load balancing`
            });
        }
    });

    if (criticalTraffic.length) {
        recommendations.push({
            id: "REC_TRAFFIC_001",
            category: "Traffic",
            priority: "Critical",
            message: `${criticalTraffic.length} severe congestion area(s)`,
            suggestion: "Deploy alternate routing and signal adjustments"
        });
    }

    recommendations.push({
        id: "REC_SCHEDULING",
        category: "Traffic & Energy",
        priority: "Medium",
        message: "Stagger schedules",
        suggestion: "Use flexible timing to reduce traffic and energy peaks"
    });

    const order = { Critical: 0, High: 1, Medium: 2, Low: 3 };
    return recommendations.sort((a, b) => order[a.priority] - order[b.priority]);
}

function getRecommendations(req, res) {
    const recommendations = recommendationsEngine(traffic, energy);
    res.json({
        timestamp: new Date().toISOString(),
        totalRecommendations: recommendations.length,
        criticalRecommendations: recommendations.filter((item) => item.priority === "Critical").length,
        recommendations
    });
}

module.exports = { getRecommendations, recommendationsEngine };
