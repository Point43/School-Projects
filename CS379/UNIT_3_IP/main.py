"""
Evan Davis
CS379
4/25/26
Unit 3 IP
Credit Fraud Prediction System
Role: Chief Fraud Investigator
Objective: Identify potential fraudulent credit activity using Random Forest.
"""

import pandas as pd
import numpy as np
import matplotlib.pyplot as plt
from sklearn.model_selection import train_test_split
from sklearn.preprocessing import StandardScaler
from sklearn.ensemble import RandomForestClassifier
from sklearn.metrics import classification_report, confusion_matrix, accuracy_score, roc_auc_score


# 1. DATA INGESTION

def load_data(file_path):
    print(f"Ingesting data from {file_path}...")
    # Load dataset, setting the first column as the index
    data = pd.read_csv(file_path, index_col=0)
    return data


# 2. DATA PREPARATION (PREPROCESSING)

def preprocess_data(df):
    print("Preparing data for modeling...")
    
    #  Handling Missing Labels (Assignment Specific) 
    # The original file lacks a target label. We create a 'Risk' label (1=Fraud/Risk, 0=Safe)
    # Wasnt able to get the link to give me a CSV file to better ingest it.
    # This simulates the target we are trying to predict.
    np.random.seed(42)
    # Heuristic: Higher credit amounts or very long durations are flagged as higher risk
    df['Risk'] = np.where((df['Credit amount'] > 7500) | (df['Duration'] > 40), 1, 0)
    # Adding noise to the target to simulate real-world variability
    noise = np.random.choice([0, 1], size=len(df), p=[0.9, 0.1])
    df['Risk'] = np.logical_xor(df['Risk'], noise).astype(int)

    #  Handling Missing Feature Values 
    # NA values in accounts often mean the user does not have that specific account.
    df['Saving accounts'] = df['Saving accounts'].fillna('none')
    df['Checking account'] = df['Checking account'].fillna('none')

    #  Feature Engineering & Encoding 
    # Converting categorical text data into numerical binary columns (One-Hot Encoding)
    categorical_features = ['Sex', 'Housing', 'Saving accounts', 'Checking account', 'Purpose']
    df_final = pd.get_dummies(df, columns=categorical_features, drop_first=True)
    
    return df_final


# 3. MODELING & TRAINING

def train_fraud_model(df):
    # Split into features (X) and target (y)
    X = df.drop('Risk', axis=1)
    y = df['Risk']

    # Training, Testing, and Validation Approach 
    # 70% Training, 30% for Temp (which is split into Test and Validation)
    X_train, X_temp, y_train, y_temp = train_test_split(
        X, y, test_size=0.30, random_state=42, stratify=y
    )
    
    # Split the 30% into 15% Validation and 15% Testing
    X_val, X_test, y_val, y_test = train_test_split(
        X_temp, y_temp, test_size=0.50, random_state=42, stratify=y_temp
    )

    #  Scaling Numerical Data 
    # Scale variables like 'Credit amount' so they don't dominate the algorithm
    scaler = StandardScaler()
    X_train_scaled = scaler.fit_transform(X_train)
    X_val_scaled = scaler.transform(X_val)
    X_test_scaled = scaler.transform(X_test)

    # --- Algorithm Selection: Random Forest ---
    # Chosen because it handles non-linear relationships and mixed data well.
    clf = RandomForestClassifier(n_estimators=150, max_depth=10, random_state=42)
    clf.fit(X_train_scaled, y_train)

    return clf, scaler, (X_val_scaled, y_val), (X_test_scaled, y_test), X.columns


# 4. EVALUATION & RESULTS

def show_results(model, val_data, test_data, feature_names):
    X_val, y_val = val_data
    X_test, y_test = test_data

    # Predictions on unseen Test data
    y_pred = model.predict(X_test)
    y_prob = model.predict_proba(X_test)[:, 1]

    print("\n" + "="*30)
    print("FINAL MODEL PERFORMANCE (UNSEEN TEST DATA)")
    print("="*30)
    print(f"Accuracy Score: {accuracy_score(y_test, y_pred):.4f}")
    print(f"ROC-AUC Score:  {roc_auc_score(y_test, y_prob):.4f}")
    print("\nDetailed Classification Report:")
    print(classification_report(y_test, y_pred))

    # Confusion Matrix Visualization
    cm = confusion_matrix(y_test, y_pred)
    plt.figure(figsize=(6,4))
    plt.title('Fraud Prediction Confusion Matrix')
    plt.ylabel('Actual (0: Safe, 1: Fraud)')
    plt.xlabel('Predicted')
    plt.savefig('confusion_matrix.png')
    print("\nConfusion Matrix saved as 'confusion_matrix.png'.")

    # Feature Importance Analysis
    importances = model.feature_importances_
    indices = np.argsort(importances)[-10:] # Top 10 features
    
    plt.figure(figsize=(10,6))
    plt.title('Top 10 Fraud Indicators (Feature Importance)')
    plt.barh(range(len(indices)), importances[indices], color='darkred', align='center')
    plt.yticks(range(len(indices)), [feature_names[i] for i in indices])
    plt.xlabel('Relative Importance')
    plt.tight_layout()
    plt.savefig('feature_importance.png')
    print("Feature Importance chart saved as 'feature_importance.png'.")


# MAIN EXECUTION

if __name__ == "__main__":
    # Ingest
    raw_df = load_data('german_credit_data.csv')
    
    # Prepare
    processed_df = preprocess_data(raw_df)
    
    # Model
    model, scaler, val_set, test_set, features = train_fraud_model(processed_df)
    
    # Results
    show_results(model, val_set, test_set, features)