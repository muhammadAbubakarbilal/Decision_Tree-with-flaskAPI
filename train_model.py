import pandas as pd
from id3_model import ID3DecisionTree
import pickle

# Read the dataset
df = pd.read_csv('synthetic_weather.csv')

# Create and train the model
model = ID3DecisionTree()
model.fit(df)

# Save the model
with open('id3_model.pkl', 'wb') as f:
    pickle.dump(model, f)

print("Model trained and saved successfully!")
