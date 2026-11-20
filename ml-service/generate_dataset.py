import os
import random
import pandas as pd

# Set deterministic seed for reproducibility
random.seed(42)

symptom_cols = [
    'fever',
    'fatigue',
    'weight_loss',
    'bone_pain',
    'night_sweats',
    'swollen_nodes',
    'frequent_infections',
    'easy_bruising'
]

data = []

# 1. Negative / Low-risk healthy or minor cases (Target = 0)
# Typically 0 to 2 minor general symptoms (e.g., occasional fatigue or mild fever)
for _ in range(250):
    num_symptoms = random.choices([0, 1, 2, 3], weights=[0.25, 0.45, 0.25, 0.05])[0]
    active_symptoms = set(random.sample(symptom_cols, num_symptoms))
    
    # Severe hallmark symptoms rarely present together in negative cases
    row = {col: 1 if col in active_symptoms else 0 for col in symptom_cols}
    
    # If severe triad occurs by chance, adjust
    if row['bone_pain'] == 1 and row['easy_bruising'] == 1 and row['swollen_nodes'] == 1:
        row['bone_pain'] = 0
        
    row['target'] = 0
    data.append(row)

# 2. Positive / Elevated risk cases (Target = 1)
# Hallmark clusters: swollen nodes, easy bruising, night sweats, bone pain, frequent infections, weight loss
for _ in range(250):
    num_symptoms = random.choices([3, 4, 5, 6, 7, 8], weights=[0.10, 0.25, 0.30, 0.20, 0.10, 0.05])[0]
    # Prioritize classic hallmark indicators
    weights = [0.12, 0.15, 0.14, 0.14, 0.13, 0.16, 0.14, 0.16]
    selected = set()
    while len(selected) < num_symptoms:
        pick = random.choices(symptom_cols, weights=weights)[0]
        selected.add(pick)
        
    row = {col: 1 if col in selected else 0 for col in symptom_cols}
    # Ensure at least 2 classic hallmarks exist for target=1
    hallmark_count = row['swollen_nodes'] + row['easy_bruising'] + row['bone_pain'] + row['frequent_infections']
    if hallmark_count < 2:
        row['swollen_nodes'] = 1
        row['easy_bruising'] = 1

    row['target'] = 1
    data.append(row)

df = pd.DataFrame(data)
# Shuffle rows
df = df.sample(frac=1, random_state=42).reset_index(drop=True)

out_dir = os.path.join(os.path.dirname(__file__), 'dataset')
os.makedirs(out_dir, exist_ok=True)
csv_path = os.path.join(out_dir, 'dataset.csv')
df.to_csv(csv_path, index=False)
print(f"Generated {len(df)} records in {csv_path}")
print(df['target'].value_counts())
