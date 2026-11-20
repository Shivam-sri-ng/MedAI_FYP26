import os
import json
from flask import Flask, request, jsonify
from flask_cors import CORS
from preprocess import EXPECTED_FEATURES
from predict import predict_risk, get_model

app = Flask(__name__)
CORS(app)

@app.route('/', methods=['GET'])
def root():
    return jsonify({
        "service": "AI Based Disease Prediction ML Microservice",
        "status": "online",
        "expected_features": EXPECTED_FEATURES,
        "endpoints": {
            "health": "/health",
            "features": "/features",
            "predict": "/predict (POST)"
        }
    })

@app.route('/health', methods=['GET'])
def health():
    try:
        model, model_name = get_model()
        return jsonify({
            "status": "healthy",
            "model_loaded": True,
            "model_name": model_name
        }), 200
    except Exception as e:
        return jsonify({
            "status": "model_missing",
            "model_loaded": False,
            "error": str(e),
            "hint": "Run train_model.py to generate models."
        }), 200

@app.route('/features', methods=['GET'])
def get_features():
    return jsonify({
        "features": EXPECTED_FEATURES,
        "description": "Binary features representing symptom presence (1 = Present, 0 = Absent)"
    }), 200

@app.route('/predict', methods=['POST'])
def predict():
    try:
        data = request.get_json(force=True, silent=True)
        if not data:
            return jsonify({
                "success": False,
                "error": "Invalid JSON payload provided"
            }), 400

        result = predict_risk(data)

        return jsonify({
            "success": True,
            "prediction": result["prediction"],
            "riskLevel": result["riskLevel"],
            "probability": result["probability"],
            "modelUsed": result["modelUsed"],
            "featuresEvaluated": result["featuresEvaluated"],
            "disclaimer": "AI-based preliminary risk indication only. NOT a certified medical diagnosis."
        }), 200

    except FileNotFoundError as fnf:
        return jsonify({
            "success": False,
            "error": "ML model has not been trained yet. Please execute train_model.py.",
            "details": str(fnf)
        }), 503
    except Exception as e:
        return jsonify({
            "success": False,
            "error": "Prediction inference failed",
            "details": str(e)
        }), 500

if __name__ == '__main__':
    port = int(os.environ.get('ML_PORT', 5001))
    print(f"Starting ML Microservice on port {port}...")
    app.run(host='0.0.0.0', port=port, debug=False)
