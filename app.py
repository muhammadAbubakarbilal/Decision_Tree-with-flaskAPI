from id3_model import ID3DecisionTree
import pickle
import pandas as pd
from flask import Flask, request, jsonify, render_template
import pickle
import pandas as pd

app = Flask(__name__)

# Load the saved ID3 model
try:
    with open('id3_model.pkl', 'rb') as f:
        model = pickle.load(f)
    print("Model loaded successfully")
    print("Model tree structure:", model.tree)  # Print the tree structure
except Exception as e:
    print(f"Error loading model: {str(e)}")
    model = None

@app.route('/')
def index():
    return render_template('index.html')

@app.route('/predict', methods=['POST'])
def predict():
    try:
        # Define valid values for each feature
        valid_values = {
            'Outlook': ['Sunny', 'Overcast', 'Rain'],
            'Humidity': ['High', 'Normal'],
            'Wind': ['Strong', 'Weak'],
            'Temperature': ['Hot', 'Mild', 'Cool']
        }
        
        # Get input values and capitalize first letter
        input_data = {
            'Outlook': request.form.get('feature1', '').capitalize(),
            'Humidity': request.form.get('feature2', '').capitalize(),
            'Wind': request.form.get('feature3', '').capitalize(),
            'Temperature': request.form.get('feature4', '').capitalize()
        }
        
        # Validate inputs
        for feature, value in input_data.items():
            if not value or value not in valid_values[feature]:
                return jsonify({
                    'error': f"Invalid value for {feature}. Must be one of: {', '.join(valid_values[feature])}"
                })
        
        if model is None:
            return jsonify({'error': "Model not loaded correctly"})
            
        try:
            df = pd.DataFrame([input_data])
            prediction = model.predict(df)[0]
            
            if prediction is None:
                return jsonify({'error': "Model returned None prediction"})
                
            return jsonify({
                'prediction': prediction,
                'input_data': input_data
            })
            
        except Exception as e:
            print(f"Error during prediction: {str(e)}")
            return jsonify({'error': f"Prediction error: {str(e)}"})

    except Exception as e:
        print(f"Unexpected error: {str(e)}")
        return jsonify({'error': str(e)})

if __name__ == '__main__':
    app.run(debug=True)
