const traffic = [
    { id: 1, roadId: "A-23", area: "Cours de la Révolution", hour: 7, vehicleCount: 2245, congestionLevel: "High", status: "Congested" },
    { id: 2, roadId: "A-01", area: "Sidi Brahim", hour: 12, vehicleCount: 1543, congestionLevel: "Low", status: "Clear" },
    { id: 3, roadId: "A-05", area: "Pont Blanc", hour: 16, vehicleCount: 1892, congestionLevel: "Medium", status: "Moderate" },
    { id: 4, roadId: "A-12", area: "Sidi Salem", hour: 18, vehicleCount: 3567, congestionLevel: "Critical", status: "Severe Congestion" },
    { id: 5, roadId: "A-09", area: "Champ de Mars", hour: 19, vehicleCount: 1200, congestionLevel: "Medium", status: "Moderate" }
];

const energy = [
    { id: 1, zone: "Annaba Centre", consumption: 4234, peakLoad: "5,500 kW", status: "Normal" },
    { id: 2, zone: "El Bouni", consumption: 3892, peakLoad: "4,000 kW", status: "High" },
    { id: 3, zone: "Sidi Amar", consumption: 2876, peakLoad: "3,200 kW", status: "Normal" },
    { id: 4, zone: "Berrahal", consumption: 1430, peakLoad: "1,800 kW", status: "Normal" },
    { id: 5, zone: "Seraïdi", consumption: 950, peakLoad: "1,200 kW", status: "Normal" }
];

const security = [
    { id: 1, zone: "Annaba Port", alerts: 2, status: "Active", cameraCount: 45, threatLevel: "medium" },
    { id: 2, zone: "University Badji Mokhtar", alerts: 0, status: "Secure", cameraCount: 32, threatLevel: "low" },
    { id: 3, zone: "Airport Rabah Bitat", alerts: 1, status: "Alert", cameraCount: 20, threatLevel: "high" },
    { id: 4, zone: "Zone Industrielle", alerts: 3, status: "Critical", cameraCount: 58, threatLevel: "critical" }
];

const threats = [
    { id: 1, type: "malware", level: "critical", source: "email", frequency: 14, description: "Malware attack detected on admin inbox", timestamp: "2026-04-25T09:20:00.000Z" },
    { id: 2, type: "login", level: "medium", source: "vpn", frequency: 5, description: "Suspicious repeated login attempt", timestamp: "2026-04-25T11:10:00.000Z" },
    { id: 3, type: "network", level: "high", source: "gateway", frequency: 9, description: "Possible breach on edge gateway", timestamp: "2026-04-25T14:45:00.000Z" }
];

module.exports = { traffic, energy, security, threats };
