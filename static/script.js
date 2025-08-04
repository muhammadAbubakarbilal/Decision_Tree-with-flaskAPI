/**
 * Weather-based Decision Tree Classifier Frontend
 * This script handles the form submission and displays the prediction results
 * with a detailed decision path explanation.
 */

document.addEventListener('DOMContentLoaded', function() {
    const form = document.getElementById('predictionForm');
    const resultDiv = document.getElementById('resultDiv');

    form.addEventListener('submit', async function(e) {
        e.preventDefault();
        
        // Show loading state on button
        const submitButton = form.querySelector('button[type="submit"]');
        submitButton.textContent = 'Predicting...';
        submitButton.disabled = true;

        // Get form data
        const formData = new FormData(form);

        try {
            // Send POST request
            const response = await fetch('/predict', {
                method: 'POST',
                body: formData
            });

            const response_data = await response.text();
            // Try to parse the response as JSON
            let data;
            try {
                data = JSON.parse(response_data);
            } catch (e) {
                console.error('Failed to parse JSON:', response_data);
                throw new Error('Invalid response format');
            }
            
            // Create new result HTML
            let resultHTML = '';
            if (data.error) {
                resultHTML = `
                    <div class="result error">
                        <strong>Error:</strong> ${data.error}
                    </div>
                `;
            } else {
                const shouldPlay = data.prediction === 'Yes';
                const decision = getDecisionExplanation(data.input_data);
                resultHTML = `
                    <div class="result ${shouldPlay ? 'success' : 'error'}">
                        <h3>Should you play?</h3>
                        <p class="prediction-text">
                            ${shouldPlay ? 'Yes, Let\'s Play! 🎮' : 'No, Better Stay Home 🏠'}
                        </p>
                        
                        <div class="decision-path">
                            <h4>How did we decide?</h4>
                            ${decision}
                        </div>
                        
                        <div class="input-summary">
                            <h4>Weather Conditions:</h4>
                            <ul>
                                <li><strong>Weather:</strong> ${data.input_data.Outlook}</li>
                                <li><strong>Humidity:</strong> ${data.input_data.Humidity}</li>
                                <li><strong>Wind:</strong> ${data.input_data.Wind}</li>
                                <li><strong>Temperature:</strong> ${data.input_data.Temperature}</li>
                            </ul>
                        </div>
                    </div>
                `;
            }

            // Fade out current result
            if (resultDiv.innerHTML !== '') {
                resultDiv.style.opacity = '0';
                await new Promise(r => setTimeout(r, 300));
            }

            // Update and fade in new result
            resultDiv.innerHTML = resultHTML;
            resultDiv.style.display = 'block';
            resultDiv.style.opacity = '0';
            
            // Force reflow
            resultDiv.offsetHeight;
            resultDiv.style.opacity = '1';

        } catch (error) {
            console.error('Error:', error);
            resultDiv.innerHTML = `
                <div class="result error">
                    <strong>Error:</strong> Something went wrong. Please try again.
                </div>
            `;
            resultDiv.style.display = 'block';
            resultDiv.style.opacity = '1';
        } finally {
            // Reset button state
            submitButton.textContent = 'Predict';
            submitButton.disabled = false;
        }
    });

    // Helper function to get decision explanation
    function getDecisionExplanation(input) {
        let explanation = '';
        
        // Decision tree logic based on the input
        if (input.Outlook === 'Overcast') {
            explanation = `
                <div class="decision-step">
                    <span class="condition">Weather is Overcast</span>
                    <span class="arrow">→</span>
                    <span class="result">Perfect for playing! ✓</span>
                </div>
            `;
        } else if (input.Outlook === 'Rain') {
            if (input.Wind === 'Weak') {
                explanation = `
                    <div class="decision-step">
                        <span class="condition">It's raining with weak wind</span>
                        <span class="arrow">→</span>
                        <span class="result">Still good for playing! ✓</span>
                    </div>
                `;
            } else { // Strong wind
                explanation = `
                    <div class="decision-step">
                        <span class="condition">It's raining with strong wind</span>
                        <span class="arrow">→</span>
                        <span class="condition">Checking temperature (${input.Temperature}) and humidity (${input.Humidity})</span>
                        <span class="arrow">→</span>
                        <span class="result">${input.Humidity === 'High' ? 'We can play! ✓' : 'Better stay home ✗'}</span>
                    </div>
                `;
            }
        } else if (input.Outlook === 'Sunny') {
            if (input.Humidity === 'High') {
                explanation = `
                    <div class="decision-step">
                        <span class="condition">It's sunny but very humid</span>
                        <span class="arrow">→</span>
                        <span class="result">Too uncomfortable, stay home ✗</span>
                    </div>
                `;
            } else {
                explanation = `
                    <div class="decision-step">
                        <span class="condition">It's sunny with normal humidity</span>
                        <span class="arrow">→</span>
                        <span class="condition">Checking temperature (${input.Temperature}) and wind (${input.Wind})</span>
                        <span class="arrow">→</span>
                        <span class="result">${determinePlayForSunnyNormalHumidity(input.Temperature, input.Wind)}</span>
                    </div>
                `;
            }
        }
        
        return explanation;
    }

    // Helper function to determine play condition for Sunny weather with Normal humidity
    function determinePlayForSunnyNormalHumidity(temp, wind) {
        if (temp === 'Hot') {
            return wind === 'Weak' ? 'Perfect conditions! ✓' : 'Too hot with strong wind ✗';
        } else if (temp === 'Mild') {
            return wind === 'Strong' ? 'Nice weather for playing! ✓' : 'Not ideal conditions ✗';
        } else if (temp === 'Cool') {
            return 'Too cool to play ✗';
        }
        return 'Unable to determine conditions';
    }
});
