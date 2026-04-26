import sys
import json
from functools import lru_cache

try:
    from sklearn.tree import DecisionTreeClassifier
except ImportError:
    DecisionTreeClassifier = None

WEATHER_ENCODING = {"sunny": 0, "cloudy": 1, "rainy": 2, "stormy": 3}
CONGESTION_LABELS = {0: "Low", 1: "Medium", 2: "High"}
LABEL_ENCODING = {"Low": 0, "Medium": 1, "High": 2}
THREAT_TYPE_ENCODING = {"malware": 0, "login": 1, "network": 2, "phishing": 3, "ddos": 4}
SOURCE_ENCODING = {"email": 0, "vpn": 1, "gateway": 2, "firewall": 3, "endpoint": 4, "web": 5}
THREAT_LABELS = {0: "medium", 1: "high", 2: "critical"}
THREAT_LABEL_ENCODING = {"medium": 0, "high": 1, "critical": 2}
THREAT_KEYWORDS = {
    "critical": ["breach", "attack", "malware", "ransomware"],
    "high": ["suspicious", "phishing", "ddos", "scan"],
}
TRAINING_RECORDS = [
    {"hour": 6, "vehicles": 30, "weather": "sunny", "congestion": "Low"},
    {"hour": 7, "vehicles": 55, "weather": "sunny", "congestion": "Low"},
    {"hour": 7, "vehicles": 85, "weather": "cloudy", "congestion": "Medium"},
    {"hour": 8, "vehicles": 120, "weather": "cloudy", "congestion": "Medium"},
    {"hour": 8, "vehicles": 155, "weather": "rainy", "congestion": "High"},
    {"hour": 9, "vehicles": 180, "weather": "rainy", "congestion": "High"},
    {"hour": 10, "vehicles": 70, "weather": "sunny", "congestion": "Low"},
    {"hour": 12, "vehicles": 90, "weather": "sunny", "congestion": "Medium"},
    {"hour": 13, "vehicles": 65, "weather": "cloudy", "congestion": "Low"},
    {"hour": 17, "vehicles": 200, "weather": "stormy", "congestion": "High"},
    {"hour": 17, "vehicles": 115, "weather": "cloudy", "congestion": "Medium"},
    {"hour": 18, "vehicles": 140, "weather": "sunny", "congestion": "High"},
    {"hour": 18, "vehicles": 160, "weather": "cloudy", "congestion": "High"},
    {"hour": 21, "vehicles": 50, "weather": "rainy", "congestion": "Low"},
    {"hour": 14, "vehicles": 100, "weather": "sunny", "congestion": "Medium"},
    {"hour": 15, "vehicles": 110, "weather": "rainy", "congestion": "Medium"},
    {"hour": 19, "vehicles": 170, "weather": "cloudy", "congestion": "High"},
    {"hour": 20, "vehicles": 95, "weather": "cloudy", "congestion": "Medium"},
    {"hour": 22, "vehicles": 90, "weather": "sunny", "congestion": "Low"},
    {"hour": 3, "vehicles": 15, "weather": "stormy", "congestion": "Low"},
    {"hour": 5, "vehicles": 25, "weather": "rainy", "congestion": "Low"},
]
THREAT_TRAINING_RECORDS = [
    {"type": "malware", "frequency": 14, "source": "email", "description": "Malware attack on inbox", "level": "critical"},
    {"type": "network", "frequency": 9, "source": "gateway", "description": "Possible breach on gateway", "level": "high"},
    {"type": "login", "frequency": 4, "source": "vpn", "description": "Repeated suspicious login", "level": "medium"},
    {"type": "phishing", "frequency": 7, "source": "email", "description": "Phishing campaign detected", "level": "high"},
    {"type": "ddos", "frequency": 12, "source": "web", "description": "Distributed denial attack", "level": "critical"},
]


def is_rush_hour(hour):
    return hour in {7, 8, 9, 17, 18, 19}


def is_bad_weather(weather):
    return weather in {"rainy", "stormy"}


def build_traffic_features(hour, vehicles, weather):
    return [
        hour,
        vehicles,
        WEATHER_ENCODING[weather],
        int(is_rush_hour(hour)),
        int(is_bad_weather(weather)),
    ]


def load_training_data():
    features = []
    labels = []

    for record in TRAINING_RECORDS:
        features.append(build_traffic_features(record["hour"], record["vehicles"], record["weather"]))
        labels.append(LABEL_ENCODING[record["congestion"]])

    return features, labels


def load_threat_training_data():
    features = []
    labels = []

    for record in THREAT_TRAINING_RECORDS:
        features.append(
            [
                THREAT_TYPE_ENCODING[record["type"]],
                int(record["frequency"]),
                SOURCE_ENCODING[record["source"]],
            ]
        )
        labels.append(THREAT_LABEL_ENCODING[record["level"]])

    return features, labels


def validate_payload(payload):
    if not isinstance(payload, dict):
        raise ValueError("Payload must be a JSON object")

    required = ["hour", "vehicles", "weather"]
    for field in required:
        if field not in payload:
            raise ValueError(f"Missing field: {field}")

    if isinstance(payload["hour"], bool) or not isinstance(payload["hour"], int):
        raise ValueError("hour must be an integer")
    if payload["hour"] < 0 or payload["hour"] > 23:
        raise ValueError("hour must be between 0 and 23")
    if isinstance(payload["vehicles"], bool) or not isinstance(payload["vehicles"], int):
        raise ValueError("vehicles must be an integer")
    if payload["vehicles"] < 0:
        raise ValueError("vehicles must be a non-negative integer")
    if not isinstance(payload["weather"], str):
        raise ValueError("weather must be a string")

    weather = payload["weather"].strip().lower()
    if weather not in WEATHER_ENCODING:
        raise ValueError(f"weather must be one of {list(WEATHER_ENCODING.keys())}")

    return {
        "hour": payload["hour"],
        "vehicles": payload["vehicles"],
        "weather": weather,
        "weather_code": WEATHER_ENCODING[weather],
    }


def validate_threat_payload(payload):
    if not isinstance(payload, dict):
        raise ValueError("Payload must be a JSON object")

    required = ["type", "frequency", "source"]
    for field in required:
        if field not in payload:
            raise ValueError(f"Missing field: {field}")

    threat_type = str(payload["type"]).strip().lower()
    source = str(payload["source"]).strip().lower()
    description = str(payload.get("description", "")).strip().lower()

    if not threat_type:
        raise ValueError("type must be a non-empty string")
    if not source:
        raise ValueError("source must be a non-empty string")
    if isinstance(payload["frequency"], bool) or not isinstance(payload["frequency"], int):
        raise ValueError("frequency must be an integer")
    if payload["frequency"] < 0:
        raise ValueError("frequency must be a non-negative integer")

    return {
        "type": threat_type,
        "frequency": payload["frequency"],
        "source": source,
        "description": description,
        "type_code": THREAT_TYPE_ENCODING.get(threat_type, len(THREAT_TYPE_ENCODING)),
        "source_code": SOURCE_ENCODING.get(source, len(SOURCE_ENCODING)),
    }


def train_model():
    if DecisionTreeClassifier is None:
        return None

    X, y = load_training_data()
    model = DecisionTreeClassifier(max_depth=5, random_state=42)
    model.fit(X, y)
    return model


def train_threat_model():
    if DecisionTreeClassifier is None:
        return None

    X, y = load_threat_training_data()
    model = DecisionTreeClassifier(max_depth=4, random_state=42)
    model.fit(X, y)
    return model


@lru_cache(maxsize=1)
def load_model():
    return train_model()


@lru_cache(maxsize=1)
def load_threat_model():
    return train_threat_model()


def predict_with_rules(data):
    hour = data["hour"]
    vehicles = data["vehicles"]
    weather = data["weather"]

    rush_hour = is_rush_hour(hour)
    bad_weather = is_bad_weather(weather)

    if vehicles >= 155 or (bad_weather and vehicles >= 120) or (rush_hour and vehicles >= 135):
        return "High"

    if vehicles <= 60 and not rush_hour and not bad_weather:
        return "Low"

    if vehicles >= 95 or (rush_hour and vehicles >= 75) or (bad_weather and vehicles >= 85):
        return "Medium"

    return "Low"


def combine_traffic_predictions(model_prediction, rule_prediction, data):
    vehicles = data["vehicles"]
    rush_hour = is_rush_hour(data["hour"])
    bad_weather = is_bad_weather(data["weather"])

    if vehicles >= 155:
        return "High"

    if rush_hour and bad_weather and vehicles >= 110:
        return "High"

    if not rush_hour and not bad_weather and vehicles <= 90:
        return "Low"

    if bad_weather and vehicles <= 45:
        return "Low"

    if rule_prediction == "High" or model_prediction == "High":
        if vehicles >= 125 or (rush_hour and vehicles >= 110) or (bad_weather and vehicles >= 110):
            return "High"

    if rule_prediction == "Medium" or model_prediction == "Medium":
        return "Medium"

    return model_prediction


def predict_congestion(payload):
    data = validate_payload(payload)
    rule_prediction = predict_with_rules(data)
    model = load_model()

    if model is None:
        prediction = rule_prediction
    else:
        features = [build_traffic_features(data["hour"], data["vehicles"], data["weather"])]
        label = int(model.predict(features)[0])
        model_prediction = CONGESTION_LABELS[label]
        prediction = combine_traffic_predictions(model_prediction, rule_prediction, data)

    return {
        "prediction": prediction,
        "input": {
            "hour": data["hour"],
            "vehicles": data["vehicles"],
            "weather": data["weather"],
        },
    }


def classify_with_rules(data):
    description = data["description"]
    frequency = data["frequency"]

    if any(word in description for word in THREAT_KEYWORDS["critical"]) or frequency > 10:
        return "critical"

    if any(word in description for word in THREAT_KEYWORDS["high"]) or frequency > 5:
        return "high"

    return "medium"


def response_for_level(level, anomaly_detected):
    suggestions = {
        "critical": "Block source and investigate immediately",
        "high": "Increase monitoring and verify source",
        "medium": "Monitor activity",
    }

    if anomaly_detected and level != "critical":
        level = "high"

    return {
        "level": level,
        "suggestion": suggestions[level],
        "anomalyDetected": anomaly_detected,
    }


def classify_threat(payload):
    data = validate_threat_payload(payload)
    model = load_threat_model()
    anomaly_detected = data["frequency"] > 10

    if model is None:
        level = classify_with_rules(data)
    else:
        features = [[data["type_code"], data["frequency"], data["source_code"]]]
        level = THREAT_LABELS[int(model.predict(features)[0])]

        if classify_with_rules(data) == "critical":
            level = "critical"

    return response_for_level(level, anomaly_detected)


if __name__ == "__main__":
    if len(sys.argv) not in {2, 3}:
        print(json.dumps({"error": 'Usage: python model.py <traffic|threat> \'{"...": "..."}\''}))
        sys.exit(1)

    try:
        if len(sys.argv) == 2:
            task = "traffic"
            payload = json.loads(sys.argv[1])
        else:
            task = sys.argv[1].strip().lower()
            payload = json.loads(sys.argv[2])

        if task == "traffic":
            print(json.dumps(predict_congestion(payload)))
        elif task == "threat":
            print(json.dumps(classify_threat(payload)))
        else:
            raise ValueError("task must be 'traffic' or 'threat'")
    except Exception as exc:
        print(json.dumps({"error": str(exc), "statusCode": 400}))
        sys.exit(1)
