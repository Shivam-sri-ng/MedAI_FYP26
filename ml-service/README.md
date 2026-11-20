# Machine Learning Prediction Microservice

## Project Name
**AI Based Disease Prediction and Doctor Recommendation System**

This microservice handles clinical symptom preprocessing, model training, evaluation, risk stratification, and real-time inference via a Flask REST API.

---

## 1. Symptom Features (Input Vector)
The dataset and model evaluate exactly 8 clinical binary symptoms (0 = Absent, 1 = Present):
1. `fever`
2. `fatigue`
3. `weight_loss`
4. `bone_pain`
5. `night_sweats`
6. `swollen_nodes`
7. `frequent_infections`
8. `easy_bruising`

Target:
- `0`: Negative / Low Symptom Indication
- `1`: Positive / High Symptom Indication

---

## 2. Machine Learning Algorithms
In strict accordance with the project requirements, 3 primary classification algorithms are implemented and evaluated:
1. **Multinomial Naive Bayes** (Probabilistic baseline)
2. **Logistic Regression** (L2-regularized linear classification)
3. **Random Forest Classifier** (Ensemble tree decision forest with 100 estimators)

The training pipeline evaluates each on a 20% stratified test split and records:
- **Accuracy**
- **Precision**
- **Recall**
- **F1-Score**

The top-performing model is persisted as `models/best_model.pkl` along with metadata in `models/feature_columns.json`.

---

## 3. Risk Stratification Logic
The predicted probability ($P$) is translated into actionable, calibrated clinical risk tiers:

| Probability Range | Risk Classification | Recommended Specialist Tier | Next Clinical Steps |
| :--- | :--- | :--- | :--- |
| $P < 0.35$ | **LOW RISK** | **General Physician** | Routine symptomatic checkup and lifestyle guidance |
| $0.35 \le P < 0.70$ | **MEDIUM RISK** | **Pathologist / General Physician** | Lab testing (e.g. Complete Blood Count) & physical review |
| $P \ge 0.70$ | **HIGH RISK** | **Hematologist / Oncologist** | Priority specialist consultation for specialized hematological evaluation |

> **Medical Disclaimer:** The AI prediction is a preliminary risk indication and is NOT a medical diagnosis.

---

## 4. Setup and Execution

### Step 1: Activate Virtual Environment
```bash
cd ml-service
venv\Scripts\activate   # Windows
# or source venv/bin/activate on Linux/Mac
```

### Step 2: Generate Dataset (if needed)
```bash
python generate_dataset.py
```

### Step 3: Train and Evaluate Models
```bash
python train_model.py
```

### Step 4: Run Flask Microservice
```bash
python app.py
```
The ML microservice will start on `http://127.0.0.1:5001`.

---

## 5. API Reference
- `GET /health`: Health check and loaded model status
- `GET /features`: Expected JSON feature keys
- `POST /predict`: Generate risk prediction

**Example Request:**
```json
{
  "fever": 1,
  "fatigue": 1,
  "weight_loss": 0,
  "bone_pain": 1,
  "night_sweats": 0,
  "swollen_nodes": 1,
  "frequent_infections": 0,
  "easy_bruising": 1
}
```

**Example Response:**
```json
{
  "success": true,
  "prediction": "High Symptom Pattern Detected",
  "riskLevel": "HIGH",
  "probability": 0.85,
  "modelUsed": "Random Forest",
  "disclaimer": "AI-based preliminary risk indication only. NOT a certified medical diagnosis."
}
```
