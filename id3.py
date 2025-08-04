import pickle
from id3 import ID3DecisionTree
import pandas as pd

# Example training
df = pd.read_csv('your_dataset.csv')  # replace with your dataset
X = df[['feature1', 'feature2', 'feature3']]
y = df['label']

model = ID3DecisionTree()
model.fit(X, y)

# Save the model
with open('id3_model.pkl', 'wb') as f:
    pickle.dump(model, f)
