# 🌆 Annaba Smart City Dashboard (v2.0)
### AI-Powered Infrastructure & Cyber-Security Panel

A high-performance, ultra-responsive management suite for the city of **Annaba, Algeria**. This project integrates Node.js backend architecture with Python Machine Learning models to provide predictive analytics and real-time threat detection.

---

## 🚀 Key Features

### 1. 🧠 AI Traffic Forecasting
- **Machine Learning Integration**: Utilizes Python Scikit-Learn models to predict congestion levels (Low/Medium/High).
- **Dynamic Analytics**: Automatically calculates average traffic volume and peak activity hours based on real-time data.
- **Localized Data**: Optimized for Annaba's specific traffic patterns (e.g., Sidi Brahim, Cours de la Révolution).

### 2. 🛡️ Cyber-Threat Intelligence
- **ML Classification**: Real-time classification of security logs into *Normal*, *Suspicious*, or *Critical* using a Naive Bayes/Decision Tree approach.
- **Auto-Response Suggestion**: AI-driven suggestions for mitigation (e.g., "Block IP", "Isolate Node").
- **Keyword-Based Detection**: Advanced NLP filtering for high-risk terms in log descriptions.

### 3. ⚡ Energy Grid Management
- **Sector Monitoring**: Track consumption across city zones (Port, Center, Industrial).
- **Anomaly Detection**: Rule-based detection of unusual energy spikes.

### 4. 📊 Advanced Reporting & UX
- **Ultra-Responsive UI**: A modern, glassmorphism-themed dashboard that works flawlessly on mobile, tablet, and desktop.
- **Export System**: Professional PDF/CSV export modules with custom styling for print.
- **Localization**: Full support for Arabic/English with city-specific naming conventions.

---

## 🛠️ Technology Stack

- **Backend**: Node.js, Express.js
- **AI/ML**: Python 3, Scikit-Learn, Pandas, NumPy
- **Frontend**: Vanilla JavaScript (ES6+), CSS3 (Fluid Typography & Grid)
- **Integration**: `child_process` bridge between Node and Python

---

## 📦 Installation & Setup

### 1. Prerequisites
- Node.js (v16+)
- Python 3.x
- `pip install numpy pandas scikit-learn`

### 2. Setup
```bash
# Install dependencies
npm install

# Start the server (Development)
npm run dev

# The dashboard will be available at:
# http://localhost:3000
```

---

## 🔌 API Documentation

| Endpoint | Method | Description |
| :--- | :--- | :--- |
| `/api/predict-traffic` | `POST` | Get ML-based traffic congestion prediction |
| `/api/classify-threat` | `POST` | Classify security logs via AI |
| `/api/traffic/analytics` | `GET` | Get peak hours and volume stats |
| `/api/threats` | `GET/POST` | Manage city security logs |
| `/api/energy` | `GET` | Retrieve energy consumption data |

---

## 📁 Project Structure
- `ai/`: Python ML models and utility scripts.
- `src/public/`: Ultra-responsive frontend (HTML/CSS/JS).
- `src/routes/`: Express API routers.
- `src/controllers/`: Business logic and AI bridge.
- `src/data/`: JSON-based city data stores.
