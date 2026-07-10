"""
Name: Evan Davis
Date: 04/05/2026
Course: CS379T

Description:
This program uses a supervised machine learning algorithm
(Decision Tree Classifier) to classify iris flower species
based on their physical features.
"""

# Import libraries
import pandas as pd
import numpy as np
from sklearn.datasets import load_iris
from sklearn.model_selection import train_test_split
from sklearn.tree import DecisionTreeClassifier
from sklearn.metrics import accuracy_score, classification_report

# Load dataset
iris = load_iris()

# Convert to DataFrame for easier handling
data = pd.DataFrame(iris.data, columns=iris.feature_names)
data['species'] = iris.target

# Display dataset preview
print("First 5 rows of dataset:")
print(data.head())

# Define features (X) and target (y)
X = data.drop('species', axis=1)
y = data['species']

# Split dataset into training and testing sets (80/20)
X_train, X_test, y_train, y_test = train_test_split(
    X, y, test_size=0.2, random_state=42
)

# Create Decision Tree model
model = DecisionTreeClassifier(
    max_depth=3,        # limits complexity
    random_state=42
)

# Train the model
model.fit(X_train, y_train)

# Make predictions
y_pred = model.predict(X_test)

# Evaluate accuracy
accuracy = accuracy_score(y_test, y_pred)

print("\nModel Accuracy:")
print(accuracy)

# Detailed performance report
print("\nClassification Report:")
print(classification_report(y_test, y_pred))

# Feature importance
importances = model.feature_importances_
feature_names = X.columns

print("\nFeature Importances:")
for i in range(len(feature_names)):
    print(f"{feature_names[i]}: {importances[i]:.4f}")

# Example prediction
# Format: [sepal length, sepal width, petal length, petal width]
sample_flower = np.array([[5.1, 3.5, 1.4, 0.2]])

prediction = model.predict(sample_flower)

print("\nSample Prediction (0=Setosa, 1=Versicolor, 2=Virginica):")
print(prediction[0])

# Convert numeric prediction to actual species name
species_names = iris.target_names
print("Predicted Species:", species_names[prediction[0]])