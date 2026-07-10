"""
Name: Evan Davis | Date: 04/02/2026 | Course: CS379T
- This program uses KMeans clustering (unsupervised learning)
to group Titanic passengers based on their features.-
"""

import pandas as pd
import numpy as np
from sklearn.cluster import KMeans
from sklearn.preprocessing import LabelEncoder, scale
import matplotlib.pyplot as plt

# Load dataset
df = pd.read_csv('CS379T-Week-1-IP.csv')

# Strip column names to remove whitespace
df.columns = df.columns.str.strip()

# Drop columns that are textual or irrelevant
drop_cols = ['name', 'ticket', 'cabin', 'body', 'home.dest', 'boat']
df = df.drop(columns=[col for col in drop_cols if col in df.columns])

# Fill missing values 
# We split the dataframe into numeric and non-numeric for safety
num_cols = df.select_dtypes(include=[np.number]).columns
cat_cols = df.select_dtypes(exclude=[np.number]).columns

df[num_cols] = df[num_cols].fillna(0)
df[cat_cols] = df[cat_cols].fillna("Unknown")

# Encode all non-numeric columns
le = LabelEncoder()
for col in cat_cols:
    # Convert to string first to ensure no weird Pandas types remain
    df[col] = le.fit_transform(df[col].astype(str))

# Safety check: Force everything to a float for Scikit-Learn
df = df.astype(float)

print("Column types after encoding:")
print(df.dtypes)

# Look for 'survived' in any casing
target_col = next((c for c in df.columns if c.lower() == 'survived'), None)

if target_col is not None:
    X = df.drop(target_col, axis=1).values
else:
    X = df.values

# Scale features
X = scale(X)

# 6 Apply KMeans
kmeans = KMeans(n_clusters=2, random_state=42, n_init=10)
kmeans.fit(X)

#Output results
print("\n" + "="*30)
print("Clustering Complete.")
print("Cluster Centers (Scaled):")
print(kmeans.cluster_centers_)
print("\nSample Cluster Assignments (First 10):")
print(kmeans.labels_[:10])
print("="*30)

# Now plot the results
plt.figure(figsize=(10, 6))
plt.scatter(df['age'], df['fare'], c=kmeans.labels_, cmap='viridis', marker='o', alpha=0.5)
plt.title('Titanic Clusters: Age vs Fare')
plt.xlabel('Age')
plt.ylabel('Fare')
plt.colorbar(label='Cluster ID')
plt.show()