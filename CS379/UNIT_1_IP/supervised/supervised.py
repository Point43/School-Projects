"""
Name: Evan Davis
Date: 04/02/2026
Course: CS379T
Description:
This program uses a Random Forest Classifier (supervised learning)
to predict Titanic passenger survival based on features.
"""

import pandas as pd
import numpy as np
import matplotlib.pyplot as plt
from sklearn.model_selection import train_test_split
from sklearn.ensemble import RandomForestClassifier
from sklearn.preprocessing import LabelEncoder
from sklearn.metrics import accuracy_score, classification_report


df = pd.read_csv('CS379T-Week-1-IP.csv')
df.columns = df.columns.str.strip()

# Drop non-predictive text columns
drop_cols = ['name', 'ticket', 'cabin', 'body', 'home.dest', 'boat']
df = df.drop(columns=[col for col in drop_cols if col in df.columns])

# Identify numeric vs categorical
num_cols = df.select_dtypes(include=[np.number]).columns
cat_cols = df.select_dtypes(exclude=[np.number]).columns

df[num_cols] = df[num_cols].fillna(df[num_cols].median()) # Median is better for supervised
df[cat_cols] = df[cat_cols].fillna("Unknown")

le = LabelEncoder()
for col in cat_cols:
    df[col] = le.fit_transform(df[col].astype(str))

# Define Features (X) and Target (y)
target_col = next((c for c in df.columns if c.lower() == 'survived'), None)
X = df.drop(target_col, axis=1)
y = df[target_col]

# Split Data into Training and Testing sets

X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2, random_state=42)

# Build and Train the Model
model = RandomForestClassifier(n_estimators=100, random_state=42)
model.fit(X_train, y_train)

# Make Predictions and Check Accuracy
y_pred = model.predict(X_test)
accuracy = accuracy_score(y_test, y_pred)

print(f"Model Accuracy: {accuracy * 100:.2f}%")
print("\nClassification Report:")
print(classification_report(y_test, y_pred))

# Visualization:
# This shows which factors (Age, Sex, etc.) mattered most for survival
importances = model.feature_importances_
feature_names = X.columns
indices = np.argsort(importances)

plt.figure(figsize=(10, 6))
plt.title('Feature Importances (What drove survival?)')
plt.barh(range(len(indices)), importances[indices], align='center')
plt.yticks(range(len(indices)), [feature_names[i] for i in indices])
plt.xlabel('Relative Importance')
plt.show()