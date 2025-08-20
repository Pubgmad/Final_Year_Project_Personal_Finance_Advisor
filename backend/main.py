from fastapi import FastAPI, Depends, HTTPException, status, UploadFile, File, Request
from fastapi.security import OAuth2PasswordBearer, OAuth2PasswordRequestForm
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session
from datetime import datetime, timedelta
import pandas as pd
import io
import json
from typing import List, Optional

from database import get_db, User, UserProfile, Transaction, Budget, Recommendation, AuditLog, create_tables
from security import verify_password, get_password_hash, create_access_token, verify_token, encrypt_sensitive_data, decrypt_sensitive_data
from models import UserCreate, UserLogin, UserProfileCreate, TransactionResponse, BudgetResponse, RecommendationResponse, WhatIfRequest, WhatIfResponse
from ml_engine import MLEngine
from recommendations import RecommendationEngine

app = FastAPI(title="Personal Finance Advisor", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

oauth2_scheme = OAuth2PasswordBearer(tokenUrl="token")

ml_engine = MLEngine()
rec_engine = RecommendationEngine()

create_tables()

def log_audit(db: Session, user_id: int, action: str, resource: str, details: dict, ip: str):
    audit_log = AuditLog(
        user_id=user_id,
        action=action,
        resource=resource,
        details=json.dumps(details),
        ip_address=ip
    )
    db.add(audit_log)
    db.commit()

def get_current_user(token: str = Depends(oauth2_scheme), db: Session = Depends(get_db)):
    credentials_exception = HTTPException(
        status_code=status.HTTP_401_UNAUTHORIZED,
        detail="Could not validate credentials",
        headers={"WWW-Authenticate": "Bearer"},
    )
    email = verify_token(token)
    if email is None:
        raise credentials_exception
    user = db.query(User).filter(User.email == email).first()
    if user is None:
        raise credentials_exception
    return user

@app.post("/register")
async def register(user: UserCreate, request: Request, db: Session = Depends(get_db)):
    db_user = db.query(User).filter(User.email == user.email).first()
    if db_user:
        raise HTTPException(status_code=400, detail="Email already registered")
    
    hashed_password = get_password_hash(user.password)
    db_user = User(email=user.email, hashed_password=hashed_password, full_name=user.full_name)
    db.add(db_user)
    db.commit()
    db.refresh(db_user)
    
    log_audit(db, db_user.id, "CREATE", "USER", {"email": user.email}, request.client.host)
    
    return {"message": "User created successfully"}

@app.post("/token")
async def login_for_access_token(form_data: OAuth2PasswordRequestForm = Depends(), request: Request = None, db: Session = Depends(get_db)):
    user = db.query(User).filter(User.email == form_data.username).first()
    if not user or not verify_password(form_data.password, user.hashed_password):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Incorrect email or password",
            headers={"WWW-Authenticate": "Bearer"},
        )
    access_token_expires = timedelta(minutes=30)
    access_token = create_access_token(
        data={"sub": user.email}, expires_delta=access_token_expires
    )
    
    log_audit(db, user.id, "LOGIN", "USER", {}, request.client.host if request else "")
    
    return {"access_token": access_token, "token_type": "bearer"}

@app.post("/profile")
async def create_profile(
    profile: UserProfileCreate, 
    request: Request,
    current_user: User = Depends(get_current_user), 
    db: Session = Depends(get_db)
):
    existing_profile = db.query(UserProfile).filter(UserProfile.user_id == current_user.id).first()
    if existing_profile:
        raise HTTPException(status_code=400, detail="Profile already exists")
    
    encrypted_income = encrypt_sensitive_data(str(profile.monthly_income))
    db_profile = UserProfile(
        user_id=current_user.id,
        persona=profile.persona,
        monthly_income=encrypted_income,
        age=profile.age,
        risk_appetite=profile.risk_appetite,
        goals=json.dumps(profile.goals)
    )
    db.add(db_profile)
    db.commit()
    
    log_audit(db, current_user.id, "CREATE", "PROFILE", {"persona": profile.persona}, request.client.host)
    
    return {"message": "Profile created successfully"}

@app.get("/profile")
async def get_profile(current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    profile = db.query(UserProfile).filter(UserProfile.user_id == current_user.id).first()
    if not profile:
        raise HTTPException(status_code=404, detail="Profile not found")
    
    decrypted_income = decrypt_sensitive_data(profile.monthly_income)
    return {
        "persona": profile.persona,
        "monthly_income": float(decrypted_income) if decrypted_income else 0,
        "age": profile.age,
        "risk_appetite": profile.risk_appetite,
        "goals": json.loads(profile.goals) if profile.goals else []
    }

@app.post("/upload-transactions")
async def upload_transactions(
    file: UploadFile = File(...),
    request: Request = None,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    if not file.filename.endswith('.csv'):
        raise HTTPException(status_code=400, detail="Only CSV files are allowed")
    
    content = await file.read()
    df = pd.read_csv(io.StringIO(content.decode('utf-8')))
    
    required_columns = ['date', 'description', 'amount']
    if not all(col in df.columns for col in required_columns):
        raise HTTPException(status_code=400, detail=f"CSV must contain columns: {required_columns}")
    
    transactions_added = 0
    for _, row in df.iterrows():
        try:
            transaction_date = pd.to_datetime(row['date'])
            amount = float(row['amount'])
            is_income = amount > 0
            
            category, confidence = ml_engine.categorize_transaction(row['description'], abs(amount))
            
            encrypted_original = encrypt_sensitive_data(json.dumps(row.to_dict()))
            
            existing = db.query(Transaction).filter(
                Transaction.user_id == current_user.id,
                Transaction.date == transaction_date,
                Transaction.description == row['description'],
                Transaction.amount == amount
            ).first()
            
            if not existing:
                db_transaction = Transaction(
                    user_id=current_user.id,
                    date=transaction_date,
                    description=row['description'],
                    amount=amount,
                    category=category,
                    is_income=is_income,
                    confidence_score=confidence,
                    original_data=encrypted_original
                )
                db.add(db_transaction)
                transactions_added += 1
        except Exception as e:
            continue
    
    db.commit()
    
    log_audit(db, current_user.id, "UPLOAD", "TRANSACTIONS", {"count": transactions_added}, request.client.host if request else "")
    
    return {"message": f"Successfully added {transactions_added} transactions"}

@app.get("/transactions", response_model=List[TransactionResponse])
async def get_transactions(
    skip: int = 0, 
    limit: int = 100,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    transactions = db.query(Transaction).filter(
        Transaction.user_id == current_user.id
    ).order_by(Transaction.date.desc()).offset(skip).limit(limit).all()
    
    return transactions

@app.get("/budgets", response_model=List[BudgetResponse])
async def get_budgets(current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    budgets = db.query(Budget).filter(Budget.user_id == current_user.id, Budget.is_active == True).all()
    return budgets

@app.post("/budgets")
async def create_budget(
    category: str,
    monthly_limit: float,
    request: Request,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    existing_budget = db.query(Budget).filter(
        Budget.user_id == current_user.id,
        Budget.category == category,
        Budget.is_active == True
    ).first()
    
    if existing_budget:
        existing_budget.monthly_limit = monthly_limit
    else:
        budget = Budget(
            user_id=current_user.id,
            category=category,
            monthly_limit=monthly_limit
        )
        db.add(budget)
    
    db.commit()
    log_audit(db, current_user.id, "CREATE", "BUDGET", {"category": category, "limit": monthly_limit}, request.client.host)
    
    return {"message": "Budget created/updated successfully"}

@app.get("/recommendations", response_model=List[RecommendationResponse])
async def get_recommendations(current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    profile = db.query(UserProfile).filter(UserProfile.user_id == current_user.id).first()
    if not profile:
        return []
    
    transactions = db.query(Transaction).filter(Transaction.user_id == current_user.id).all()
    budgets = db.query(Budget).filter(Budget.user_id == current_user.id, Budget.is_active == True).all()
    
    recommendations = rec_engine.generate_recommendations(profile, transactions, budgets)
    
    for rec in recommendations:
        existing_rec = db.query(Recommendation).filter(
            Recommendation.user_id == current_user.id,
            Recommendation.type == rec["type"],
            Recommendation.title == rec["title"]
        ).first()
        
        if not existing_rec:
            db_rec = Recommendation(
                user_id=current_user.id,
                type=rec["type"],
                title=rec["title"],
                description=rec["description"],
                priority=rec["priority"],
                shap_values=json.dumps(rec["shap_values"]),
                evidence=rec["evidence"]
            )
            db.add(db_rec)
    
    db.commit()
    
    return db.query(Recommendation).filter(
        Recommendation.user_id == current_user.id,
        Recommendation.is_active == True
    ).all()

@app.post("/what-if", response_model=WhatIfResponse)
async def what_if_analysis(
    request_data: WhatIfRequest,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    profile = db.query(UserProfile).filter(UserProfile.user_id == current_user.id).first()
    transactions = db.query(Transaction).filter(Transaction.user_id == current_user.id).all()
    
    if not profile:
        raise HTTPException(status_code=400, detail="User profile required for analysis")
    
    projection = rec_engine.what_if_analysis(profile, transactions, request_data)
    return projection

@app.get("/dashboard")
async def get_dashboard(current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    transactions = db.query(Transaction).filter(Transaction.user_id == current_user.id).all()
    budgets = db.query(Budget).filter(Budget.user_id == current_user.id, Budget.is_active == True).all()
    
    total_income = sum(t.amount for t in transactions if t.is_income)
    total_expenses = sum(abs(t.amount) for t in transactions if not t.is_income)
    
    categories = {}
    for t in transactions:
        if not t.is_income:
            categories[t.category] = categories.get(t.category, 0) + abs(t.amount)
    
    return {
        "total_income": total_income,
        "total_expenses": total_expenses,
        "savings_rate": ((total_income - total_expenses) / total_income * 100) if total_income > 0 else 0,
        "categories": categories,
        "budget_summary": [
            {
                "category": b.category,
                "limit": b.monthly_limit,
                "spent": categories.get(b.category, 0),
                "remaining": b.monthly_limit - categories.get(b.category, 0)
            } for b in budgets
        ]
    }

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)