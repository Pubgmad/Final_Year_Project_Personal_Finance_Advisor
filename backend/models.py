from pydantic import BaseModel, EmailStr
from typing import List, Optional, Dict, Any
from datetime import datetime

class UserCreate(BaseModel):
    email: EmailStr
    password: str
    full_name: str

class UserLogin(BaseModel):
    email: EmailStr
    password: str

class UserProfileCreate(BaseModel):
    persona: str  # student, freelancer, professional, smb
    monthly_income: float
    age: int
    risk_appetite: str  # low, medium, high
    goals: List[str]

class TransactionResponse(BaseModel):
    id: int
    date: datetime
    description: str
    amount: float
    category: str
    subcategory: Optional[str]
    is_income: bool
    is_recurring: bool
    confidence_score: Optional[float]
    created_at: datetime

    class Config:
        from_attributes = True

class BudgetResponse(BaseModel):
    id: int
    category: str
    monthly_limit: float
    current_spent: float
    is_active: bool
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True

class RecommendationResponse(BaseModel):
    id: int
    type: str
    title: str
    description: str
    priority: str
    shap_values: str
    evidence: str
    is_active: bool
    created_at: datetime

    class Config:
        from_attributes = True

class WhatIfRequest(BaseModel):
    income_change: float  # percentage change
    expense_change: float  # percentage change
    savings_goal: Optional[float]  # target monthly savings
    investment_amount: Optional[float]  # monthly investment
    risk_level: Optional[str]  # low, medium, high

class WhatIfResponse(BaseModel):
    monthly_projection: List[Dict[str, Any]]
    total_savings: float
    investment_returns: float
    risk_assessment: str
    confidence_bands: Dict[str, List[float]]
    recommendations: List[str]