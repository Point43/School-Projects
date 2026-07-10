"""
Name: Evan Davis
Date: 04/25/2026
Course: CS379T
Description:
This program demonstrates a Decision Tree Classifier using the Gini Impurity
splitting method. The model is trained on the Iris dataset to classify flower species.
The program includes data loading, training, prediction, and evaluation.
"""

# Import libraries
import numpy as np
import pandas as pd
from sklearn.datasets import load_iris
from sklearn.model_selection import train_test_split
from sklearn.tree import DecisionTreeClassifier
from sklearn.metrics import accuracy_score, classification_report


# Step 1: Load Dataset

print("Loading dataset...\n")

iris = load_iris()

# Convert to DataFrame for clarity
data = pd.DataFrame(data=iris.data, columns=iris.feature_names)
data['target'] = iris.target

print("Dataset preview:")
print(data.head(), "\n")


# Step 2: Split Features and Target

X = data.drop('target', axis=1)  # Features
y = data['target']               # Labels


# Step 3: Train/Test Split

X_train, X_test, y_train, y_test = train_test_split(
    X, y, test_size=0.2, random_state=42
)

print("Training samples:", len(X_train))
print("Testing samples:", len(X_test), "\n")


# Step 4: Build Decision Tree (Gini)

print("Training Decision Tree with Gini Impurity...\n")

model = DecisionTreeClassifier(
    criterion='gini',   # THIS IS THE KEY PART
    max_depth=3,        # Limit depth to avoid overfitting
    random_state=42
)

model.fit(X_train, y_train)


# Step 5: Make Predictions

y_pred = model.predict(X_test)


# Step 6: Evaluate Model

accuracy = accuracy_score(y_test, y_pred)

print("Model Accuracy:", accuracy, "\n")

print("Classification Report:")
print(classification_report(y_test, y_pred))


# Step 7: Example Predictions

print("\nSample Predictions:")

for i in range(5):
    print("Actual:", y_test.iloc[i], "| Predicted:", y_pred[i])


# Step 8: Feature Importance

print("\nFeature Importance:")

for name, importance in zip(X.columns, model.feature_importances_):
    print(f"{name}: {importance:.4f}")


# End of Program

print("\nProgram complete.")