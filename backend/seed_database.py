import sqlite3
import json
from datetime import datetime, timedelta
from database import create_tables, SessionLocal, User, UserProfile, Transaction, Budget
from security import get_password_hash, encrypt_sensitive_data
import pandas as pd

def seed_database():
    create_tables()
    db = SessionLocal()
    
    try:
        # Check if data already exists
        existing_user = db.query(User).first()
        if existing_user:
            print("Database already seeded. Skipping...")
            return
        
        # Create sample user
        sample_user = User(
            email="demo@example.com",
            hashed_password=get_password_hash("password123"),
            full_name="Demo User",
            is_active=True
        )
        db.add(sample_user)
        db.commit()
        db.refresh(sample_user)
        
        # Create user profile
        sample_profile = UserProfile(
            user_id=sample_user.id,
            persona="professional",
            monthly_income=encrypt_sensitive_data("50000"),
            age=28,
            risk_appetite="medium",
            goals=json.dumps(["Emergency Fund", "Investment Portfolio", "House Down Payment"])
        )
        db.add(sample_profile)
        db.commit()
        
        # Load and process sample transactions
        df = pd.read_csv("sample_data.csv")
        
        for _, row in df.iterrows():
            transaction_date = pd.to_datetime(row['date'])
            amount = float(row['amount'])
            is_income = amount < 0  # Negative amounts are income in our sample data
            amount = abs(amount)  # Store as positive value
            
            # Simple categorization based on description
            description = row['description'].lower()
            if any(word in description for word in ['salary', 'bonus', 'freelance', 'payment']):
                category = 'Income'
                is_income = True
            elif any(word in description for word in ['swiggy', 'zomato', 'restaurant', 'food', 'coffee']):
                category = 'Food & Dining'
                is_income = False
            elif any(word in description for word in ['uber', 'ola', 'taxi', 'auto', 'petrol', 'transport']):
                category = 'Transportation'
                is_income = False
            elif any(word in description for word in ['amazon', 'shopping', 'mall', 'store', 'clothes']):
                category = 'Shopping'
                is_income = False
            elif any(word in description for word in ['netflix', 'movie', 'gym', 'theater']):
                category = 'Entertainment'
                is_income = False
            elif any(word in description for word in ['bill', 'electricity', 'internet', 'rent', 'utility']):
                category = 'Bills & Utilities'
                is_income = False
            elif any(word in description for word in ['doctor', 'medical', 'pharmacy', 'hospital']):
                category = 'Healthcare'
                is_income = False
            elif any(word in description for word in ['school', 'fee', 'tuition', 'course', 'book']):
                category = 'Education'
                is_income = False
            elif any(word in description for word in ['travel', 'hotel', 'flight']):
                category = 'Travel'
                is_income = False
            elif any(word in description for word in ['sip', 'investment', 'mutual fund']):
                category = 'Investment'
                is_income = False
            else:
                category = 'Other'
                is_income = False
            
            transaction = Transaction(
                user_id=sample_user.id,
                date=transaction_date,
                description=row['description'],
                amount=amount if not is_income else -amount,  # Store income as negative
                category=category,
                is_income=is_income,
                confidence_score=0.85,
                original_data=encrypt_sensitive_data(json.dumps(row.to_dict()))
            )
            db.add(transaction)
        
        # Create sample budgets
        sample_budgets = [
            {"category": "Food & Dining", "monthly_limit": 8000},
            {"category": "Transportation", "monthly_limit": 5000},
            {"category": "Shopping", "monthly_limit": 10000},
            {"category": "Entertainment", "monthly_limit": 3000},
            {"category": "Bills & Utilities", "monthly_limit": 20000},
            {"category": "Healthcare", "monthly_limit": 5000},
        ]
        
        for budget_data in sample_budgets:
            # Calculate current spent for this category
            current_spent = db.query(Transaction).filter(
                Transaction.user_id == sample_user.id,
                Transaction.category == budget_data["category"],
                Transaction.is_income == False
            ).all()
            
            total_spent = sum(abs(t.amount) for t in current_spent)
            
            budget = Budget(
                user_id=sample_user.id,
                category=budget_data["category"],
                monthly_limit=budget_data["monthly_limit"],
                current_spent=total_spent,
                is_active=True
            )
            db.add(budget)
        
        db.commit()
        print("Database seeded successfully!")
        print("Sample user created:")
        print("  Email: demo@example.com")
        print("  Password: password123")
        print(f"  Transactions: {len(df)} records")
        print(f"  Budgets: {len(sample_budgets)} categories")
        
    except Exception as e:
        print(f"Error seeding database: {e}")
        db.rollback()
    finally:
        db.close()

if __name__ == "__main__":
    seed_database()