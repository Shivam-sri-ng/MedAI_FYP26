import os
import json
import joblib
import pandas as pd
from preprocess import EXPECTED_FEATURES

MODELS_DIR = os.path.join(os.path.dirname(__file__), 'models')
BEST_MODEL_PATH = os.path.join(MODELS_DIR, 'best_model.pkl')
METADATA_PATH = os.path.join(MODELS_DIR, 'feature_columns.json')

_loaded_model = None
_model_name = "Random Forest"

def get_model():
    """Lazy loader for trained model"""
    global _loaded_model, _model_name
    if _loaded_model is None:
        if os.path.exists(BEST_MODEL_PATH):
            _loaded_model = joblib.load(BEST_MODEL_PATH)
            if os.path.exists(METADATA_PATH):
                with open(METADATA_PATH, 'r') as f:
                    meta = json.load(f)
                    _model_name = meta.get('best_model', 'Random Forest')
        else:
            raise FileNotFoundError("Model file not found. Please run train_model.py first.")
    return _loaded_model, _model_name

def predict_risk(symptoms_dict):
    """
    Accepts symptoms dictionary, performs feature extraction,
    runs ML inference, and computes risk classification.
    """
    model, model_name = get_model()

    # Support nested {"symptoms": {...}} payload as well
    if isinstance(symptoms_dict, dict) and 'symptoms' in symptoms_dict and isinstance(symptoms_dict['symptoms'], dict):
        symptoms_dict = symptoms_dict['symptoms']

    # Build single-row DataFrame with exact expected feature columns
    feature_row = {}
    for feat in EXPECTED_FEATURES:
        val = symptoms_dict.get(feat, 0) if isinstance(symptoms_dict, dict) else 0
        try:
            feature_row[feat] = [int(val)]
        except (ValueError, TypeError):
            feature_row[feat] = [0]

    input_df = pd.DataFrame(feature_row)

    # Prediction probability
    if hasattr(model, 'predict_proba'):
        probabilities = model.predict_proba(input_df)[0]
        # Probability of positive class (index 1)
        prob_positive = float(probabilities[1]) if len(probabilities) > 1 else float(probabilities[0])
    else:
        pred_val = model.predict(input_df)[0]
        prob_positive = 1.0 if pred_val == 1 else 0.0

    # Risk level classification
    if prob_positive >= 0.70:
        risk_level = "HIGH"
        prediction_label = "High Symptom Pattern Detected"
    elif prob_positive >= 0.35:
        risk_level = "MEDIUM"
        prediction_label = "Moderate Symptom Pattern Detected"
    else:
        risk_level = "LOW"
        prediction_label = "Low Clinical Indication"

    return {
        "prediction": prediction_label,
        "riskLevel": risk_level,
        "probability": round(prob_positive, 2),
        "modelUsed": model_name,
        "featuresEvaluated": {k: feature_row[k][0] for k in EXPECTED_FEATURES}
    }

if __name__ == '__main__':
    # Test sample prediction
    sample = {
        "fever": 1,
        "fatigue": 1,
        "weight_loss": 1,
        "bone_pain": 1,
        "night_sweats": 1,
        "swollen_nodes": 1,
        "frequent_infections": 1,
        "easy_bruising": 1
    }
    print("Testing prediction on sample:", sample)
    try:
        res = predict_risk(sample)
        print("Prediction result:", json.dumps(res, indent=2))
    except Exception as e:
        print("Model not trained yet:", e)
