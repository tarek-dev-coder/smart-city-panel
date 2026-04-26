const page = document.body.dataset.page;

const fetchJson = async (url, options) => {
    const response = await fetch(url, options);
    if (!response.ok) {
        throw new Error(`Request failed: ${response.status}`);
    }
    return response.json();
};

const number = (value) => new Intl.NumberFormat().format(value);
const badge = (value) => `<span class="pill ${value === "Critical" || value === "critical" ? "danger" : value === "High" || value === "high" || value === "Warning" ? "warn" : "ok"}">${t(value)}</span>`;
const cards = (items) => items.map((item) => `<article class="card"><strong>${item.value}</strong><div>${item.label}</div><div class="muted">${item.note}</div></article>`).join("");
const list = (items) => items.map((item) => `<article class="item"><strong>${item.title}</strong><div>${item.body}</div></article>`).join("");

function renderTable(columns, rows) {
    return `
        <table>
            <thead><tr>${columns.map((column) => `<th>${column.label}</th>`).join("")}</tr></thead>
            <tbody>
                ${rows.map((row) => `
                    <tr>${columns.map((column) => `<td data-label="${column.label}">${column.render(row)}</td>`).join("")}</tr>
                `).join("")}
            </tbody>
        </table>
    `;
}

async function loadDashboard() {
    const [traffic, energy, alerts, recommendations, security] = await Promise.all([
        fetchJson("/api/traffic?admin=true"),
        fetchJson("/api/energy?admin=true"),
        fetchJson("/api/alerts"),
        fetchJson("/api/recommendations"),
        fetchJson("/api/security?admin=true")
    ]);

    document.getElementById("overview-stats").innerHTML = cards([
        { label: t("dynamic.sensors"), value: number(traffic.length * 32), note: t("dynamic.sensors.note") },
        { label: t("dynamic.alerts"), value: number(alerts.totalAlerts), note: t("dynamic.alerts.note") },
        { label: t("dynamic.status"), value: alerts.criticalAlerts ? t("Warning") : t("Normal"), note: t("dynamic.status.note") }
    ]);

    document.getElementById("quick-links").innerHTML = cards([
        { label: t("dynamic.traffic_sys"), value: number(traffic.length), note: t("dynamic.traffic_sys.note") },
        { label: t("dynamic.energy_sys"), value: number(energy.length), note: t("dynamic.energy_sys.note") },
        { label: t("dynamic.security_sys"), value: number(security.length), note: t("dynamic.security_sys.note") }
    ]);

    document.getElementById("dashboard-recommendations").innerHTML = list(
        recommendations.recommendations.slice(0, 3).map((item) => ({ title: `${badge(item.priority)} ${item.category}`, body: item.suggestion }))
    );

    document.getElementById("sensor-table").innerHTML = renderTable(
        [
            { label: t("table.sensor_id"), render: (row) => row.roadId },
            { label: t("table.location"), render: (row) => row.area },
            { label: t("table.type"), render: () => t("Traffic") },
            { label: t("table.status"), render: (row) => badge(row.status) },
            { label: t("table.last_update"), render: (row) => `${String(row.hour).padStart(2, "0")}:00` }
        ],
        traffic
    );

    document.getElementById("alert-table").innerHTML = renderTable(
        [
            { label: t("table.alert_id"), render: (row) => row.id },
            { label: t("table.severity"), render: (row) => badge(row.severity) },
            { label: t("table.description"), render: (row) => row.message },
            { label: t("table.timestamp"), render: (row) => new Date(row.timestamp).toLocaleString() },
            { label: t("table.status"), render: () => badge("Active") }
        ],
        alerts.alerts
    );
}

async function loadTraffic() {
    const [traffic, analytics] = await Promise.all([
        fetchJson("/api/traffic?admin=true"),
        fetchJson("/api/traffic/analytics?admin=true")
    ]);

    document.getElementById("traffic-stats").innerHTML = cards([
        { label: t("dynamic.traffic.avg"), value: number(analytics.averageTraffic), note: t("dynamic.traffic.avg.note") },
        { label: t("dynamic.traffic.peak"), value: analytics.peakHour, note: analytics.insight },
        { label: t("dynamic.traffic.peak_veh"), value: number(analytics.peakVehicleCount), note: t("dynamic.traffic.peak_veh.note") }
    ]);

    document.getElementById("traffic-table").innerHTML = renderTable(
        [
            { label: t("table.road_id"), render: (row) => row.roadId },
            { label: t("table.area"), render: (row) => row.area },
            { label: t("table.hour"), render: (row) => `${String(row.hour).padStart(2, "0")}:00` },
            { label: t("table.vehicles"), render: (row) => number(row.vehicleCount) },
            { label: t("table.congestion"), render: (row) => badge(row.congestionLevel) },
            { label: t("table.status"), render: (row) => badge(row.status) }
        ],
        traffic
    );

    document.getElementById("traffic-alerts").innerHTML = list(
        traffic
            .filter((item) => item.congestionLevel === "High" || item.congestionLevel === "Critical")
            .map((item) => ({ title: `${badge(item.congestionLevel)} ${item.area}`, body: `${number(item.vehicleCount)} vehicles at ${String(item.hour).padStart(2, "0")}:00` }))
    );
}

async function loadEnergy() {
    const [energy, recommendations] = await Promise.all([
        fetchJson("/api/energy?admin=true"),
        fetchJson("/api/recommendations")
    ]);

    const total = energy.reduce((sum, item) => sum + item.consumption, 0);
    const peak = Math.max(...energy.map((item) => {
        const val = String(item.peakLoad).replace(/,/g, "").match(/[\d.]+/);
        return val ? Number(val[0]) : 0;
    }));

    document.getElementById("energy-stats").innerHTML = cards([
        { label: t("dynamic.energy.total"), value: `${number(total)} kWh`, note: t("dynamic.energy.total.note") },
        { label: t("dynamic.energy.peak"), value: `${number(peak)} kW`, note: t("dynamic.energy.peak.note") },
        { label: t("dynamic.energy.priority"), value: (energy.find((item) => item.status === "High") || { zone: t("Stable") }).zone, note: t("dynamic.energy.priority.note") }
    ]);

    document.getElementById("energy-table").innerHTML = renderTable(
        [
            { label: t("table.zone"), render: (row) => row.zone },
            { label: t("table.consumption"), render: (row) => `${number(row.consumption)} kWh` },
            { label: t("table.peak_load"), render: (row) => row.peakLoad },
            { label: t("table.status"), render: (row) => badge(row.status) }
        ],
        energy
    );

    document.getElementById("energy-recommendations").innerHTML = list(
        recommendations.recommendations
            .filter((item) => item.category.includes("Energy"))
            .map((item) => ({ title: `${badge(item.priority)} ${item.zone || item.category}`, body: item.suggestion }))
    );
}

async function loadThreats() {
    const load = async () => {
        const params = new URLSearchParams();
        const level = document.getElementById("threat-level-filter").value.trim();
        const type = document.getElementById("threat-type-filter").value.trim();
        if (level) params.set("level", level);
        if (type) params.set("type", type.toLowerCase());

        const threats = await fetchJson(`/api/threats${params.toString() ? `?${params}` : ""}`);
        document.getElementById("threat-stats").innerHTML = cards([
            { label: t("dynamic.threat.logs"), value: number(threats.length), note: t("dynamic.threat.logs.note") },
            { label: t("dynamic.threat.critical"), value: number(threats.filter((item) => item.level === "critical").length), note: t("dynamic.threat.critical.note") },
            { label: t("dynamic.threat.freq"), value: number(threats.filter((item) => item.frequency > 10).length), note: t("dynamic.threat.freq.note") }
        ]);
        document.getElementById("threat-table").innerHTML = renderTable(
            [
                { label: t("table.id"), render: (row) => row.id },
                { label: t("table.type"), render: (row) => row.type },
                { label: t("table.level"), render: (row) => badge(row.level) },
                { label: t("table.source"), render: (row) => row.source },
                { label: t("table.description"), render: (row) => row.description }
            ],
            threats
        );
    };

    document.getElementById("threat-level-filter").addEventListener("change", load);
    document.getElementById("threat-type-filter").addEventListener("input", load);
    document.getElementById("threat-classify-form").addEventListener("submit", async (event) => {
        event.preventDefault();
        const body = Object.fromEntries(new FormData(event.currentTarget).entries());
        body.frequency = Number(body.frequency);
        const result = await fetchJson("/api/classify-threat", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(body)
        });
        document.getElementById("threat-result").innerHTML = `${badge(result.level)} ${result.suggestion}`;
    });

    await load();
}

async function loadReports() {
    const preview = document.getElementById("report-document");
    const resultMsg = document.getElementById("report-result");

    const generateCSV = (data) => {
        const headers = Object.keys(data[0]).join(",");
        const rows = data.map((row) => Object.values(row).join(",")).join("\n");
        return `${headers}\n${rows}`;
    };

    const downloadFile = (content, filename, type) => {
        const blob = new Blob([content], { type });
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = filename;
        a.click();
        URL.revokeObjectURL(url);
    };

    document.getElementById("report-form").addEventListener("submit", async (event) => {
        event.preventDefault();
        resultMsg.style.display = "flex";
        resultMsg.textContent = "Aggregating city-wide data...";

        try {
            const formData = Object.fromEntries(new FormData(event.currentTarget).entries());
            const [traffic, energy, threats, analytics] = await Promise.all([
                fetchJson("/api/traffic?admin=true"),
                fetchJson("/api/energy?admin=true"),
                fetchJson("/api/threats"),
                fetchJson("/api/traffic/analytics?admin=true")
            ]);

            const peak = Math.max(...energy.map(e => {
                const v = String(e.peakLoad).replace(/,/g,'').match(/[\d.]+/);
                return v ? Number(v[0]) : 0;
            }));
            const totalEnergy = energy.reduce((s,i)=>s+i.consumption,0);
            const criticalThreats = threats.filter(t=>t.level==="Critical").length;
            const date = new Date().toLocaleDateString();

            preview.innerHTML = `
                <div class="report-header">
                    <div>
                        <h4>${formData.title}</h4>
                        <div class="report-meta">${t("reports.report.city_status")} &nbsp;•&nbsp; ${date}</div>
                    </div>
                    <div>${badge(formData.severity)}</div>
                </div>

                <div class="report-section">
                    <h5>${t("reports.report.summary")}</h5>
                    <p style="font-size:var(--text-sm);line-height:1.7;color:var(--text-muted)">
                        This automated compliance report confirms that the Smart City infrastructure in Annaba is operating within normal parameters.
                        Average traffic volume is <strong style="color:var(--text-main)">${analytics.averageTraffic}</strong> vehicles with peak activity at hour <strong style="color:var(--text-main)">${analytics.peakHour}:00</strong>.
                        Energy grid consumption is at <strong style="color:var(--text-main)">${number(totalEnergy)} kWh</strong>.
                        Security recorded <strong style="color:var(--text-main)">${threats.length}</strong> logs with ${criticalThreats} critical flags.
                    </p>
                </div>

                <div class="report-grid">
                    <div class="report-kpi">
                        <strong>${analytics.averageTraffic}</strong>
                        <span>${t("dynamic.traffic_avg") || "Avg. Vehicles"}</span>
                    </div>
                    <div class="report-kpi">
                        <strong>${number(totalEnergy)} kWh</strong>
                        <span>${t("dynamic.energy.total")}</span>
                    </div>
                    <div class="report-kpi">
                        <strong>${peak} kW</strong>
                        <span>${t("dynamic.energy.peak")}</span>
                    </div>
                    <div class="report-kpi">
                        <strong>${criticalThreats}</strong>
                        <span>${t("threats.filter.critical")} ${t("threats.logs")}</span>
                    </div>
                </div>

                <div class="report-section" style="margin-top:var(--space-md)">
                    <h5>${t("reports.report.traffic_report")}</h5>
                    <div class="report-table-wrap">
                    <table class="report-table">
                        <thead><tr><th>${t("table.location")}</th><th>${t("table.vehicles")}</th><th>${t("table.status")}</th></tr></thead>
                        <tbody>
                            ${traffic.slice(0, 5).map(r => `<tr>
                                <td data-label="${t('table.location')}">${r.area}</td>
                                <td data-label="${t('table.vehicles')}">${number(r.vehicleCount)}</td>
                                <td data-label="${t('table.status')}">${badge(r.status)}</td>
                            </tr>`).join('')}
                        </tbody>
                    </table>
                    </div>
                </div>

                <div class="report-section">
                    <h5>${t("reports.report.energy_report")}</h5>
                    <div class="report-table-wrap">
                    <table class="report-table">
                        <thead><tr><th>${t("table.zone")}</th><th>${t("table.consumption")}</th><th>${t("table.status")}</th></tr></thead>
                        <tbody>
                            ${energy.slice(0, 4).map(e => `<tr>
                                <td data-label="${t('table.zone')}">${e.zone}</td>
                                <td data-label="${t('table.consumption')}">${e.consumption} kWh</td>
                                <td data-label="${t('table.status')}">${badge(e.status)}</td>
                            </tr>`).join('')}
                        </tbody>
                    </table>
                    </div>
                </div>

                <div class="report-section">
                    <h5>${t("reports.report.security_report")}</h5>
                    <p style="font-size:var(--text-sm);line-height:1.7;color:var(--text-muted)">
                        Security audit detected <strong style="color:var(--text-main)">${threats.length}</strong> active logs.
                        Highest frequency threat source: <strong style="color:var(--text-main)">${threats[0]?.source || "None"}</strong>.
                        All critical anomalies have been flagged for executive review.
                    </p>
                </div>

                <div class="report-footer">
                    ${t("reports.report.footer")}
                </div>
            `;

            resultMsg.textContent = t("Report ready:");
            resultMsg.className = "result ok";

            // Store data for CSV export
            window.lastReportData = { traffic, energy, threats };

        } catch (e) {
            resultMsg.textContent = `Error: ${e.message}`;
            resultMsg.className = "result danger";
        }
    });

    document.getElementById("btn-export-pdf").addEventListener("click", () => {
        if (preview.querySelector(".report-placeholder")) return alert(t("reports.report.waiting"));
        window.print();
    });

    document.getElementById("btn-export-csv").addEventListener("click", () => {
        if (!window.lastReportData) return alert(t("reports.report.waiting"));
        const csv = generateCSV(window.lastReportData.traffic);
        downloadFile(csv, "smart_city_traffic_report.csv", "text/csv");
    });

    document.getElementById("predict-form").addEventListener("submit", async (event) => {
        event.preventDefault();
        const values = Object.fromEntries(new FormData(event.currentTarget).entries());
        values.hour = Number(values.hour);
        values.vehicles = Number(values.vehicles);
        const result = await fetchJson("/api/predict-traffic", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(values)
        });
        document.getElementById("predict-result").textContent = `${t("Prediction:")} ${result.prediction}`;
    });
}

const loaders = {
    dashboard: loadDashboard,
    traffic: loadTraffic,
    energy: loadEnergy,
    threats: loadThreats,
    reports: loadReports
};
window.loaders = loaders;

Promise.resolve(loaders[page]?.()).catch((error) => {
    document.querySelectorAll(".table-wrap,.list,.stats,.result").forEach((node) => {
        if (!node.innerHTML) {
            node.textContent = error.message;
        }
    });
});
