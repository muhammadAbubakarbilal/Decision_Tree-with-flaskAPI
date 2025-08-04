import numpy as np
from collections import Counter

class ID3DecisionTree:
    def __init__(self):
        self.tree = None

    def entropy(self, y):
        counter = Counter(y)
        probs = [count/len(y) for count in counter.values()]
        return -sum(p * np.log2(p) for p in probs)

    def info_gain(self, y, x):
        entropy_before = self.entropy(y)
        
        # Calculate weighted entropy after split
        values = set(x)
        weighted_entropy = 0
        for value in values:
            subset_y = y[x == value]
            weight = len(subset_y) / len(y)
            weighted_entropy += weight * self.entropy(subset_y)
            
        return entropy_before - weighted_entropy

    def find_best_split(self, X, y):
        best_gain = -1
        best_feature = None
        
        for feature in X.columns:
            gain = self.info_gain(y, X[feature])
            if gain > best_gain:
                best_gain = gain
                best_feature = feature
                
        return best_feature

    def build_tree(self, X, y):
        # Base case: if all examples have same class
        if len(set(y)) == 1:
            return y.iloc[0]
        
        # Base case: if no features left
        if len(X.columns) == 0:
            return Counter(y).most_common(1)[0][0]
        
        # Find best feature to split on
        best_feature = self.find_best_split(X, y)
        if best_feature is None:  # No more meaningful splits
            return Counter(y).most_common(1)[0][0]
        
        # Create tree structure
        tree = {best_feature: {}}
        
        # Split on best feature
        for value in set(X[best_feature]):
            mask = X[best_feature] == value
            subset_X = X[mask].drop(columns=[best_feature])
            subset_y = y[mask]
            
            tree[best_feature][value] = self.build_tree(subset_X, subset_y)
        
        return tree

    def fit(self, df):
        X = df.drop('Play', axis=1)  # Assuming 'Play' is the target column
        y = df['Play']
        self.tree = self.build_tree(X, y)
        return self

    def predict_single(self, x, node):
        if not isinstance(node, dict):
            return node
            
        feature = list(node.keys())[0]
        value = x[feature]
        
        if value not in node[feature]:
            # If value not seen during training, return most common value from children
            values = node[feature].values()
            return Counter(values).most_common(1)[0][0]
            
        return self.predict_single(x, node[feature][value])

    def predict(self, df):
        if self.tree is None:
            raise ValueError("Model not fitted yet!")
            
        return df.apply(lambda x: self.predict_single(x, self.tree), axis=1)
