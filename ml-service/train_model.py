import os
import json
import joblib
from sklearn.model_selection import train_test_split
from sklearn.naive_bayes import MultinomialNB
from sklearn.linear_model import LogisticRegression
from sklearn.ensemble import RandomForestClassifier
from sklearn.metrics import accuracy_score, precision_score, recall_score, f1_score, classification_report
from preprocess import load_and_preprocess_data, EXPECTED_FEATURES

def train_and_evaluate_models():
    """
    Train Naive Bayes, Logistic Regression, and Random Forest.
    Evaluate each model and persist the trained models to disk.
    """
    print("=" * 60)
    print("AI Based Disease Prediction - ML Model Training Pipeline")
    print("=" * 60)

    # 1. Load and preprocess
    X, y, features = load_and_preprocess_data()

    # 2. Stratified Train/Test Split (80% train, 20% test)
    X_train, X_test, y_train, y_test = train_test_split(
        X, y, test_size=0.20, random_state=42, stratify=y
    )

    models = {
        'Naive Bayes': MultinomialNB(),
        'Logistic Regression': LogisticRegression(max_iter=1000, random_state=42),
        'Random Forest': RandomForestClassifier(n_estimators=100, max_depth=6, random_state=42)
    }

    results = {}
    fitted_models = {}

    print("\n--- Model Evaluation Results (Test Set: 20%) ---")
    for name, model in models.items():
        # Fit model
        model.fit(X_train, y_train)
        fitted_models[name] = model

        # Predict
        y_pred = model.predict(X_test)

        acc = accuracy_score(y_test, y_pred)
        prec = precision_score(y_test, y_pred, zero_division=0)
        rec = recall_score(y_test, y_pred, zero_division=0)
        f1 = f1_score(y_test, y_pred, zero_division=0)

        results[name] = {
            'accuracy': round(float(acc), 4),
            'precision': round(float(prec), 4),
            'recall': round(float(rec), 4),
            'f1_score': round(float(f1), 4)
        }

        print(f"\n[{name}]")
        print(f"  Accuracy:  {acc * 100:.2f}%")
        print(f"  Precision: {prec * 100:.2f}%")
        print(f"  Recall:    {rec * 100:.2f}%")
        print(f"  F1-Score:  {f1 * 100:.2f}%")

    # 3. Create models directory
    models_dir = os.path.join(os.path.dirname(__file__), 'models')
    os.makedirs(models_dir, exist_ok=True)

    # 4. Save individual model files
    joblib.dump(fitted_models['Naive Bayes'], os.path.join(models_dir, 'naive_bayes.pkl'))
    joblib.dump(fitted_models['Logistic Regression'], os.path.join(models_dir, 'logistic_regression.pkl'))
    joblib.dump(fitted_models['Random Forest'], os.path.join(models_dir, 'random_forest.pkl'))

    # 5. Determine best model based on F1-score and Accuracy
    best_name = max(results, key=lambda k: (results[k]['f1_score'], results[k]['accuracy']))
    best_model = fitted_models[best_name]
    joblib.dump(best_model, os.path.join(models_dir, 'best_model.pkl'))

    # 6. Save metadata and feature columns
    metadata = {
        'best_model': best_name,
        'features': features,
        'metrics': results
    }

    with open(os.path.join(models_dir, 'feature_columns.json'), 'w') as f:
        json.dump(metadata, f, indent=2)

    print("\n" + "=" * 60)
    print(f"Best Model Selected: {best_name} (F1: {results[best_name]['f1_score'] * 100:.2f}%)")
    print(f"All models saved in: {models_dir}")
    print("=" * 60)

    return metadata

if __name__ == '__main__':
    train_and_evaluate_models()
