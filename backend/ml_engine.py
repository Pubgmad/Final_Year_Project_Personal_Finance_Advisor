import pandas as pd
import numpy as np
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.linear_model import LogisticRegression
from sklearn.preprocessing import StandardScaler
from sklearn.pipeline import Pipeline
from sklearn.model_selection import train_test_split
import re
import json
from typing import Tuple, Dict, List
import shap

class MLEngine:
    def __init__(self):
        self.category_model = None
        self.vectorizer = None
        self.scaler = None
        self.categories = [
            'Food & Dining', 'Transportation', 'Shopping', 'Entertainment',
            'Bills & Utilities', 'Healthcare', 'Education', 'Travel',
            'Investment', 'Transfer', 'Income', 'Other'
        ]
        self.rules = self._create_categorization_rules()
        self._train_model()
        
    def _create_categorization_rules(self) -> Dict[str, List[str]]:
        return {
            'Food & Dining': [
                'restaurant', 'cafe', 'food', 'dining', 'swiggy', 'zomato', 
                'dominos', 'pizza', 'burger', 'kitchen', 'meal', 'lunch', 'dinner'
            ],
            'Transportation': [
                'uber', 'ola', 'taxi', 'bus', 'metro', 'train', 'petrol', 'fuel',
                'parking', 'auto', 'rickshaw', 'transport', 'travel'
            ],
            'Shopping': [
                'amazon', 'flipkart', 'myntra', 'shopping', 'store', 'mall',
                'purchase', 'buy', 'clothes', 'electronics', 'grocery'
            ],
            'Entertainment': [
                'movie', 'cinema', 'netflix', 'spotify', 'game', 'entertainment',
                'theatre', 'concert', 'show', 'subscription'
            ],
            'Bills & Utilities': [
                'electricity', 'water', 'gas', 'internet', 'mobile', 'phone',
                'bill', 'utility', 'rent', 'maintenance', 'emi'
            ],
            'Healthcare': [
                'hospital', 'doctor', 'medicine', 'pharmacy', 'medical',
                'health', 'insurance', 'clinic', 'treatment'
            ],
            'Education': [
                'school', 'college', 'university', 'course', 'tuition', 'book',
                'education', 'fee', 'learning', 'training'
            ],
            'Investment': [
                'sip', 'mutual fund', 'stock', 'share', 'investment', 'portfolio',
                'trading', 'zerodha', 'groww', 'fd', 'savings'
            ],
            'Income': [
                'salary', 'wage', 'income', 'payment', 'transfer', 'credit',
                'bonus', 'incentive', 'freelance'
            ]
        }
    
    def _train_model(self):
        training_data = self._generate_training_data()
        
        X = [desc for desc, _ in training_data]
        y = [cat for _, cat in training_data]
        
        self.vectorizer = TfidfVectorizer(max_features=1000, stop_words='english')
        X_vectorized = self.vectorizer.fit_transform(X)
        
        self.category_model = LogisticRegression(max_iter=1000, random_state=42)
        self.category_model.fit(X_vectorized, y)
        
        # Initialize SHAP explainer
        self.explainer = shap.LinearExplainer(self.category_model, X_vectorized)
    
    def _generate_training_data(self) -> List[Tuple[str, str]]:
        training_data = []
        
        for category, keywords in self.rules.items():
            for keyword in keywords:
                training_data.append((f"Payment to {keyword}", category))
                training_data.append((f"{keyword.title()} Store", category))
                training_data.append((f"Online {keyword}", category))
                training_data.append((f"{keyword} purchase", category))
        
        # Add some generic examples
        generic_examples = [
            ("ATM Withdrawal", "Other"),
            ("Bank Transfer", "Transfer"),
            ("Cash Deposit", "Income"),
            ("Interest Credit", "Income"),
            ("Service Charge", "Bills & Utilities"),
            ("Unknown Transaction", "Other")
        ]
        training_data.extend(generic_examples)
        
        return training_data
    
    def categorize_transaction(self, description: str, amount: float = 0) -> Tuple[str, float]:
        description = description.lower().strip()
        
        # Rule-based categorization first
        for category, keywords in self.rules.items():
            for keyword in keywords:
                if keyword in description:
                    return category, 0.9
        
        # ML-based categorization
        if self.category_model and self.vectorizer:
            try:
                desc_vectorized = self.vectorizer.transform([description])
                probabilities = self.category_model.predict_proba(desc_vectorized)[0]
                predicted_category_idx = np.argmax(probabilities)
                predicted_category = self.category_model.classes_[predicted_category_idx]
                confidence = probabilities[predicted_category_idx]
                
                return predicted_category, float(confidence)
            except:
                pass
        
        return "Other", 0.5
    
    def detect_recurring_transactions(self, transactions: List[Dict]) -> List[Dict]:
        df = pd.DataFrame(transactions)
        if df.empty:
            return []
        
        recurring = []
        
        # Group by similar descriptions and amounts
        for desc in df['description'].unique():
            similar_txns = df[df['description'] == desc]
            if len(similar_txns) >= 3:  # At least 3 occurrences
                amounts = similar_txns['amount'].values
                if len(set(amounts)) == 1:  # Same amount
                    dates = pd.to_datetime(similar_txns['date'])
                    date_diffs = dates.diff().dt.days.dropna()
                    
                    # Check for regular intervals (monthly: ~30 days)
                    if len(date_diffs) >= 2 and date_diffs.std() < 5:
                        avg_interval = date_diffs.mean()
                        if 25 <= avg_interval <= 35:  # Monthly recurring
                            recurring.extend(similar_txns.to_dict('records'))
        
        return recurring
    
    def get_shap_explanation(self, description: str) -> Dict:
        if not self.explainer or not self.vectorizer:
            return {}
        
        try:
            desc_vectorized = self.vectorizer.transform([description])
            shap_values = self.explainer.shap_values(desc_vectorized)
            
            if isinstance(shap_values, list):
                shap_values = shap_values[0]
            
            feature_names = self.vectorizer.get_feature_names_out()
            
            # Get top contributing features
            top_features = {}
            if len(shap_values.shape) > 1:
                shap_values = shap_values[0]
            
            feature_importance = list(zip(feature_names, shap_values))
            feature_importance.sort(key=lambda x: abs(x[1]), reverse=True)
            
            for feature, importance in feature_importance[:5]:
                if abs(importance) > 0.01:
                    top_features[feature] = float(importance)
            
            return {
                'top_features': top_features,
                'prediction_confidence': float(max(self.category_model.predict_proba(desc_vectorized)[0]))
            }
        except Exception as e:
            return {'error': str(e)}
    
    def analyze_spending_patterns(self, transactions: List[Dict]) -> Dict:
        df = pd.DataFrame(transactions)
        if df.empty:
            return {}
        
        df['date'] = pd.to_datetime(df['date'])
        df['month'] = df['date'].dt.to_period('M')
        
        # Monthly spending by category
        monthly_category = df[df['amount'] < 0].groupby(['month', 'category'])['amount'].sum().abs()
        
        # Trend analysis
        monthly_total = df[df['amount'] < 0].groupby('month')['amount'].sum().abs()
        
        # Seasonal patterns
        df['weekday'] = df['date'].dt.day_name()
        weekday_spending = df[df['amount'] < 0].groupby('weekday')['amount'].sum().abs()
        
        return {
            'monthly_trends': monthly_total.to_dict(),
            'category_trends': monthly_category.to_dict(),
            'weekday_patterns': weekday_spending.to_dict(),
            'average_monthly_spend': float(monthly_total.mean()),
            'spending_volatility': float(monthly_total.std())
        }