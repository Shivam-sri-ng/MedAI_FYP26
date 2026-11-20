import os
import pandas as pd
import numpy as np

EXPECTED_FEATURES = [
    'fever',
    'fatigue',
    'weight_loss',
    'bone_pain',
    'night_sweats',
    'swollen_nodes',
    'frequent_infections',
    'easy_bruising'
]

def load_and_preprocess_data(csv_path=None):
    """
    Load dataset from csv_path and perform cleaning, missing value handling,
    and feature validation.
    """
    if csv_path is None:
        csv_path = os.path.join(os.path.dirname(__file__), 'dataset', 'dataset.csv')

    if not os.path.exists(csv_path):
        raise FileNotFoundError(f"Dataset not found at {csv_path}. Please generate or supply dataset.csv.")

    df = pd.read_csv(csv_path)

    # Validate required columns
    for feature in EXPECTED_FEATURES:
        if feature not in df.columns:
            raise ValueError(f"Missing mandatory feature column '{feature}' in dataset.")

    if 'target' not in df.columns:
        raise ValueError("Missing 'target' column in dataset.")

    # Handle missing values
    df[EXPECTED_FEATURES] = df[EXPECTED_FEATURES].fillna(0)
    df['target'] = df['target'].fillna(0)

    # Cast to binary integer type
    for col in EXPECTED_FEATURES + ['target']:
        df[col] = df[col].astype(int)

    X = df[EXPECTED_FEATURES]
    y = df['target']

    print(f"[Preprocessing] Loaded {len(df)} samples with {len(EXPECTED_FEATURES)} features.")
    print(f"[Preprocessing] Class distribution: 0={sum(y==0)}, 1={sum(y==1)}")

    return X, y, EXPECTED_FEATURES

if __name__ == '__main__':
    X, y, features = load_and_preprocess_data()
    print("Features:", features)
    print("Sample feature matrix shape:", X.shape)
