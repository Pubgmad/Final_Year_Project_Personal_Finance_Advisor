import pandas as pd
import numpy as np
from typing import List, Dict, Any
from datetime import datetime, timedelta
import json
from ml_engine import MLEngine

class RecommendationEngine:
    def __init__(self):
        self.ml_engine = MLEngine()
        self.persona_configs = {
            'student': {
                'savings_target': 0.15,
                'investment_allocation': 0.4,
                'risk_tolerance': 'medium',
                'priority_categories': ['Education', 'Food & Dining', 'Transportation']
            },
            'freelancer': {
                'savings_target': 0.25,
                'investment_allocation': 0.3,
                'risk_tolerance': 'low',
                'priority_categories': ['Bills & Utilities', 'Healthcare', 'Transportation']
            },
            'professional': {
                'savings_target': 0.30,
                'investment_allocation': 0.5,
                'risk_tolerance': 'medium',
                'priority_categories': ['Investment', 'Healthcare', 'Entertainment']
            },
            'smb': {
                'savings_target': 0.20,
                'investment_allocation': 0.35,
                'risk_tolerance': 'low',
                'priority_categories': ['Bills & Utilities', 'Transportation', 'Other']
            }
        }
    
    def generate_recommendations(self, profile, transactions: List, budgets: List) -> List[Dict]:
        if not profile:
            return []
        
        recommendations = []
        
        # Convert to DataFrame for analysis
        tx_data = []
        for tx in transactions:
            tx_data.append({
                'date': tx.date,
                'amount': tx.amount,
                'category': tx.category,
                'is_income': tx.is_income,
                'description': tx.description
            })
        
        df = pd.DataFrame(tx_data)
        if df.empty:
            return self._get_onboarding_recommendations(profile)
        
        # Calculate key metrics
        monthly_income = self._get_monthly_income(profile, df)
        monthly_expenses = self._get_monthly_expenses(df)
        current_savings_rate = (monthly_income - monthly_expenses) / monthly_income if monthly_income > 0 else 0
        
        # Generate persona-specific recommendations
        persona_config = self.persona_configs.get(profile.persona, self.persona_configs['professional'])
        
        # Savings recommendations
        savings_recs = self._generate_savings_recommendations(
            current_savings_rate, persona_config['savings_target'], monthly_income, profile.persona
        )
        recommendations.extend(savings_recs)
        
        # Budget recommendations
        budget_recs = self._generate_budget_recommendations(df, budgets, persona_config)
        recommendations.extend(budget_recs)
        
        # Investment recommendations
        investment_recs = self._generate_investment_recommendations(
            profile, monthly_income, current_savings_rate, persona_config
        )
        recommendations.extend(investment_recs)
        
        # Category-specific recommendations
        category_recs = self._generate_category_recommendations(df, persona_config)
        recommendations.extend(category_recs)
        
        # Debt recommendations (if applicable)
        debt_recs = self._generate_debt_recommendations(df, monthly_income)
        recommendations.extend(debt_recs)
        
        return recommendations[:10]  # Top 10 recommendations
    
    def _get_monthly_income(self, profile, df: pd.DataFrame) -> float:
        if not df.empty:
            income_txns = df[df['is_income'] == True]
            if not income_txns.empty:
                monthly_income = income_txns['amount'].sum() / max(1, len(income_txns['date'].dt.to_period('M').unique()))
                return monthly_income
        
        # Fallback to profile data
        try:
            from security import decrypt_sensitive_data
            return float(decrypt_sensitive_data(profile.monthly_income))
        except:
            return 50000.0  # Default assumption
    
    def _get_monthly_expenses(self, df: pd.DataFrame) -> float:
        if df.empty:
            return 0
        
        expense_txns = df[df['is_income'] == False]
        if expense_txns.empty:
            return 0
        
        return abs(expense_txns['amount'].sum()) / max(1, len(expense_txns['date'].dt.to_period('M').unique()))
    
    def _generate_savings_recommendations(self, current_rate: float, target_rate: float, income: float, persona: str) -> List[Dict]:
        recommendations = []
        
        if current_rate < target_rate:
            deficit = target_rate - current_rate
            amount_needed = deficit * income
            
            shap_values = {
                'current_savings_rate': current_rate,
                'target_savings_rate': target_rate,
                'income_level': income,
                'persona_factor': 0.8
            }
            
            if persona == 'student':
                rec = {
                    'type': 'savings',
                    'title': 'Increase Student Savings Rate',
                    'description': f'You\'re saving {current_rate:.1%}, but students should aim for {target_rate:.1%}. Start with small amounts like ₹{amount_needed/12:.0f} monthly.',
                    'priority': 'medium',
                    'shap_values': shap_values,
                    'evidence': f'Students benefit from early savings habits. Your current rate is {abs(current_rate-target_rate):.1%} below recommended levels.'
                }
            elif persona == 'freelancer':
                rec = {
                    'type': 'savings',
                    'title': 'Build Freelancer Emergency Fund',
                    'description': f'Create a 6-month emergency fund of ₹{income*6:.0f}. Save an additional ₹{amount_needed:.0f} monthly to reach {target_rate:.1%} savings rate.',
                    'priority': 'high',
                    'shap_values': shap_values,
                    'evidence': f'Freelancers face income volatility. Your {current_rate:.1%} savings rate needs improvement for financial security.'
                }
            elif persona == 'professional':
                rec = {
                    'type': 'savings',
                    'title': 'Optimize Professional Savings',
                    'description': f'Increase savings to {target_rate:.1%} by automating ₹{amount_needed:.0f} monthly transfers. Consider salary account auto-transfers.',
                    'priority': 'high',
                    'shap_values': shap_values,
                    'evidence': f'Professionals should leverage consistent income for wealth building. Gap of {deficit:.1%} needs addressing.'
                }
            else:  # SMB
                rec = {
                    'type': 'savings',
                    'title': 'Business Owner Savings Strategy',
                    'description': f'Separate business and personal savings. Aim for {target_rate:.1%} personal savings rate with ₹{amount_needed:.0f} monthly.',
                    'priority': 'medium',
                    'shap_values': shap_values,
                    'evidence': f'SMB owners often mix business and personal finances. Your {current_rate:.1%} rate can be improved.'
                }
            
            recommendations.append(rec)
        
        return recommendations
    
    def _generate_budget_recommendations(self, df: pd.DataFrame, budgets: List, persona_config: Dict) -> List[Dict]:
        recommendations = []
        
        if df.empty:
            return recommendations
        
        # Analyze spending by category
        category_spending = df[df['is_income'] == False].groupby('category')['amount'].sum().abs()
        
        # Check for overspending in key categories
        for category in persona_config['priority_categories']:
            if category in category_spending.index:
                monthly_spend = category_spending[category]
                
                # Budget thresholds based on persona
                thresholds = {
                    'Food & Dining': 0.15,
                    'Transportation': 0.10,
                    'Entertainment': 0.05,
                    'Shopping': 0.10,
                    'Bills & Utilities': 0.20
                }
                
                if category in thresholds:
                    monthly_income = self._get_monthly_income(None, df) or 50000
                    recommended_budget = monthly_income * thresholds[category]
                    
                    if monthly_spend > recommended_budget * 1.2:  # 20% over recommended
                        shap_values = {
                            'current_spend': float(monthly_spend),
                            'recommended_spend': float(recommended_budget),
                            'overspend_ratio': float(monthly_spend / recommended_budget),
                            'category_priority': 0.7
                        }
                        
                        rec = {
                            'type': 'budget',
                            'title': f'Reduce {category} Spending',
                            'description': f'You\'re spending ₹{monthly_spend:.0f} monthly on {category}. Consider reducing to ₹{recommended_budget:.0f}.',
                            'priority': 'high' if monthly_spend > recommended_budget * 1.5 else 'medium',
                            'shap_values': shap_values,
                            'evidence': f'{category} spending is {monthly_spend/recommended_budget:.1f}x the recommended amount for your profile.'
                        }
                        recommendations.append(rec)
        
        return recommendations
    
    def _generate_investment_recommendations(self, profile, income: float, savings_rate: float, persona_config: Dict) -> List[Dict]:
        recommendations = []
        
        if savings_rate < 0.1:  # Less than 10% savings
            return recommendations
        
        investable_amount = income * savings_rate * persona_config['investment_allocation']
        risk_level = persona_config['risk_tolerance']
        
        shap_values = {
            'investable_amount': investable_amount,
            'risk_tolerance': risk_level,
            'age_factor': (35 - profile.age) / 35 if profile.age < 35 else 0,
            'persona_factor': 0.6
        }
        
        if profile.persona == 'student':
            rec = {
                'type': 'investment',
                'title': 'Start SIP Investment',
                'description': f'Begin with a small SIP of ₹{investable_amount:.0f} in diversified mutual funds. Start your wealth journey early.',
                'priority': 'medium',
                'shap_values': shap_values,
                'evidence': f'Early investment at age {profile.age} provides significant compound growth benefits.'
            }
        elif profile.persona == 'freelancer':
            rec = {
                'type': 'investment',
                'title': 'Stable Investment Portfolio',
                'description': f'Invest ₹{investable_amount:.0f} monthly in balanced funds and fixed deposits for steady returns amid income volatility.',
                'priority': 'high',
                'shap_values': shap_values,
                'evidence': f'Freelancers need stable investments to offset income uncertainty. Balanced approach recommended.'
            }
        elif profile.persona == 'professional':
            rec = {
                'type': 'investment',
                'title': 'Diversified Investment Strategy',
                'description': f'Allocate ₹{investable_amount:.0f} monthly across equity (60%), debt (30%), and alternative investments (10%).',
                'priority': 'high',
                'shap_values': shap_values,
                'evidence': f'Steady income allows for aggressive wealth building. Your savings rate of {savings_rate:.1%} supports this strategy.'
            }
        else:  # SMB
            rec = {
                'type': 'investment',
                'title': 'Business-Personal Investment Split',
                'description': f'Separate ₹{investable_amount:.0f} monthly for personal investments. Consider tax-efficient instruments.',
                'priority': 'medium',
                'shap_values': shap_values,
                'evidence': f'SMB owners benefit from clear business-personal financial separation and tax optimization.'
            }
        
        recommendations.append(rec)
        return recommendations
    
    def _generate_category_recommendations(self, df: pd.DataFrame, persona_config: Dict) -> List[Dict]:
        recommendations = []
        
        if df.empty:
            return recommendations
        
        # Analyze unusual spending patterns
        patterns = self.ml_engine.analyze_spending_patterns(
            df.to_dict('records') if not df.empty else []
        )
        
        if 'spending_volatility' in patterns and patterns['spending_volatility'] > 5000:
            shap_values = {
                'spending_volatility': patterns['spending_volatility'],
                'average_spend': patterns.get('average_monthly_spend', 0),
                'consistency_score': 0.3
            }
            
            rec = {
                'type': 'budget',
                'title': 'Reduce Spending Volatility',
                'description': f'Your monthly spending varies by ₹{patterns["spending_volatility"]:.0f}. Create consistent budgets for better planning.',
                'priority': 'medium',
                'shap_values': shap_values,
                'evidence': f'High spending volatility (₹{patterns["spending_volatility"]:.0f}) makes financial planning difficult.'
            }
            recommendations.append(rec)
        
        return recommendations
    
    def _generate_debt_recommendations(self, df: pd.DataFrame, income: float) -> List[Dict]:
        recommendations = []
        
        if df.empty:
            return recommendations
        
        # Look for EMI or debt-related transactions
        debt_keywords = ['emi', 'loan', 'credit card', 'interest', 'debt']
        debt_txns = df[df['description'].str.contains('|'.join(debt_keywords), case=False, na=False)]
        
        if not debt_txns.empty:
            monthly_debt = abs(debt_txns['amount'].sum()) / max(1, len(debt_txns['date'].dt.to_period('M').unique()))
            debt_to_income = monthly_debt / income if income > 0 else 0
            
            if debt_to_income > 0.4:  # More than 40% of income going to debt
                shap_values = {
                    'debt_to_income_ratio': debt_to_income,
                    'monthly_debt_amount': monthly_debt,
                    'debt_burden_score': 0.9
                }
                
                rec = {
                    'type': 'debt',
                    'title': 'High Debt Burden Alert',
                    'description': f'Your debt payments (₹{monthly_debt:.0f}) are {debt_to_income:.1%} of income. Consider debt consolidation or restructuring.',
                    'priority': 'high',
                    'shap_values': shap_values,
                    'evidence': f'Debt-to-income ratio of {debt_to_income:.1%} exceeds recommended 40% threshold.'
                }
                recommendations.append(rec)
        
        return recommendations
    
    def _get_onboarding_recommendations(self, profile) -> List[Dict]:
        base_recommendations = [
            {
                'type': 'onboarding',
                'title': 'Start Tracking Expenses',
                'description': 'Upload your bank statements or transaction CSVs to get personalized insights.',
                'priority': 'high',
                'shap_values': {'onboarding_score': 1.0},
                'evidence': 'Transaction data is essential for personalized financial advice.'
            },
            {
                'type': 'budget',
                'title': 'Set Initial Budgets',
                'description': 'Create budgets for key categories like food, transportation, and entertainment.',
                'priority': 'medium',
                'shap_values': {'budget_importance': 0.8},
                'evidence': 'Budgeting is the foundation of good financial management.'
            }
        ]
        
        return base_recommendations
    
    def what_if_analysis(self, profile, transactions: List, request) -> Dict:
        # Convert transactions to DataFrame
        tx_data = []
        for tx in transactions:
            tx_data.append({
                'date': tx.date,
                'amount': tx.amount,
                'category': tx.category,
                'is_income': tx.is_income
            })
        
        df = pd.DataFrame(tx_data)
        
        # Calculate current metrics
        current_income = self._get_monthly_income(profile, df)
        current_expenses = self._get_monthly_expenses(df)
        
        # Apply what-if changes
        new_income = current_income * (1 + request.income_change / 100)
        new_expenses = current_expenses * (1 + request.expense_change / 100)
        
        # 12-month projection
        monthly_projection = []
        cumulative_savings = 0
        
        for month in range(12):
            monthly_savings = new_income - new_expenses
            cumulative_savings += monthly_savings
            
            # Add some randomness for realistic projections
            np.random.seed(42 + month)
            income_variance = np.random.normal(0, new_income * 0.05)
            expense_variance = np.random.normal(0, new_expenses * 0.1)
            
            projected_income = new_income + income_variance
            projected_expenses = new_expenses + expense_variance
            
            monthly_projection.append({
                'month': month + 1,
                'income': float(projected_income),
                'expenses': float(projected_expenses),
                'savings': float(projected_income - projected_expenses),
                'cumulative_savings': float(cumulative_savings)
            })
        
        # Investment returns calculation
        investment_amount = request.investment_amount or (monthly_savings * 0.3)
        risk_multipliers = {'low': 0.08, 'medium': 0.12, 'high': 0.16}
        annual_return = risk_multipliers.get(request.risk_level, 0.12)
        
        investment_returns = investment_amount * 12 * (1 + annual_return)
        
        # Confidence bands
        confidence_bands = {
            'income_lower': [p['income'] * 0.9 for p in monthly_projection],
            'income_upper': [p['income'] * 1.1 for p in monthly_projection],
            'expenses_lower': [p['expenses'] * 0.8 for p in monthly_projection],
            'expenses_upper': [p['expenses'] * 1.2 for p in monthly_projection]
        }
        
        # Risk assessment
        savings_rate = (new_income - new_expenses) / new_income if new_income > 0 else 0
        if savings_rate > 0.3:
            risk_assessment = "Low Risk - Excellent savings rate"
        elif savings_rate > 0.15:
            risk_assessment = "Medium Risk - Good savings rate"
        else:
            risk_assessment = "High Risk - Low savings rate"
        
        # Recommendations based on projections
        recommendations = []
        if cumulative_savings < 0:
            recommendations.append("Reduce expenses to avoid negative savings")
        if savings_rate < 0.15:
            recommendations.append("Increase income or cut expenses to improve savings rate")
        if investment_amount < monthly_savings * 0.2:
            recommendations.append("Consider investing more of your savings for better returns")
        
        return {
            'monthly_projection': monthly_projection,
            'total_savings': float(cumulative_savings),
            'investment_returns': float(investment_returns),
            'risk_assessment': risk_assessment,
            'confidence_bands': confidence_bands,
            'recommendations': recommendations
        }