# Personal Finance Advisor

A privacy-first AI personal finance management system for India that provides dynamic, context-aware recommendations with explainable AI (XAI) features.

## Features

- **Privacy-First Design**: All sensitive data is encrypted at rest with comprehensive audit logging
- **AI-Powered Categorization**: Automatic transaction categorization using machine learning
- **Persona-Based Recommendations**: Tailored advice for Students, Freelancers, Professionals, and Small Business Owners
- **What-If Analysis**: Simulate different financial scenarios with 12-month projections
- **Explainable AI**: SHAP-based explanations for all AI recommendations
- **Budget Tracking**: Set and monitor spending limits across categories
- **Transaction Management**: CSV upload with intelligent parsing and deduplication

## Tech Stack

### Backend
- **FastAPI** - Modern Python web framework
- **SQLite** - Lightweight database (easily switchable to PostgreSQL)
- **SQLAlchemy** - Database ORM
- **scikit-learn** - Machine learning for categorization
- **SHAP** - Explainable AI for recommendation transparency
- **Cryptography** - Data encryption at rest

### Frontend
- **React 18** with TypeScript
- **Tailwind CSS** - Utility-first styling
- **Zustand** - Lightweight state management
- **React Query** - Server state management
- **Recharts** - Data visualization
- **React Hook Form** - Form handling

## Quick Start

### Prerequisites

- Python 3.8+
- Node.js 16+
- npm or yarn

### Backend Setup

1. **Navigate to the project directory:**
   ```bash
   cd personal_finance_advisor
   ```

2. **Install Python dependencies:**
   ```bash
   pip install -r requirements.txt
   ```

3. **Initialize and seed the database:**
   ```bash
   cd backend
   python seed_database.py
   ```

4. **Start the FastAPI server:**
   ```bash
   uvicorn main:app --reload --host 0.0.0.0 --port 8000
   ```

   The backend will be available at `http://localhost:8000`
   API documentation: `http://localhost:8000/docs`

### Frontend Setup

1. **Navigate to frontend directory:**
   ```bash
   cd frontend
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Start the development server:**
   ```bash
   npm start
   ```

   The frontend will be available at `http://localhost:3000`

### Sample Data

The application comes with pre-seeded sample data:

- **Demo User**: 
  - Email: `demo@example.com`
  - Password: `password123`
- **Sample Transactions**: 50+ realistic Indian financial transactions
- **Pre-configured Budgets**: 6 category budgets with spending data

## Usage Guide

### 1. Getting Started

1. **Register a new account** or use the demo credentials
2. **Create your profile** by selecting your persona (Student/Freelancer/Professional/SMB)
3. **Upload transactions** via CSV file or use the pre-loaded sample data

### 2. CSV Upload Format

Your CSV should have these columns:
```csv
date,description,amount
2024-01-15,Salary Credit,-50000
2024-01-16,Swiggy Order,450
2024-01-17,Uber Ride,280
```

- **date**: YYYY-MM-DD format
- **description**: Transaction description
- **amount**: Positive for expenses, negative for income

### 3. Features Walkthrough

#### Dashboard
- Overview of income, expenses, and savings rate
- Visual spending breakdown by category
- Budget progress tracking

#### Transactions
- Upload and manage transaction data
- View categorized transactions with confidence scores
- Automatic duplicate detection

#### Budgets
- Set monthly spending limits by category
- Track progress with visual indicators
- Get alerts when approaching limits

#### AI Recommendations
- Personalized financial advice based on your profile
- Explainable AI with SHAP values showing decision factors
- Evidence-based reasoning for each recommendation

#### What-If Analysis
- Simulate income/expense changes
- 12-month financial projections
- Confidence bands showing uncertainty ranges
- Investment return calculations

#### Profile Management
- Update persona and financial goals
- Modify risk appetite settings
- View encrypted data handling

## Architecture

### Data Security
- **Encryption**: All sensitive financial data encrypted at rest using Fernet encryption
- **Audit Logs**: Comprehensive logging of all user actions with IP tracking
- **Authentication**: JWT-based secure authentication
- **Privacy**: No third-party data sharing, local SQLite storage

### AI/ML Pipeline
- **Transaction Categorization**: TF-IDF + Logistic Regression with rule-based fallbacks
- **Recommendation Engine**: Persona-based financial advice with SHAP explanations
- **Pattern Detection**: Recurring transaction identification
- **Forecasting**: Monte Carlo-style projections with confidence intervals

### Database Schema
- **Users & Profiles**: Encrypted personal and financial information
- **Transactions**: Categorized spending data with ML confidence scores
- **Budgets**: Category-wise spending limits and tracking
- **Recommendations**: AI-generated advice with explainability data
- **Audit Logs**: Security and compliance tracking

## Customization

### Adding New Personas
Edit `backend/recommendations.py` to add new user personas with specific financial advice patterns.

### Extending Categories
Modify `backend/ml_engine.py` to add new transaction categories or improve categorization rules.

### Database Migration
To switch to PostgreSQL, update the `DATABASE_URL` in `backend/database.py`:
```python
DATABASE_URL = "postgresql://user:password@localhost/finance_advisor"
```

## API Documentation

Once the backend is running, visit `http://localhost:8000/docs` for interactive API documentation with all endpoints, request/response schemas, and authentication details.

Key endpoints:
- `POST /register` - User registration
- `POST /token` - Authentication
- `POST /upload-transactions` - CSV transaction upload
- `GET /recommendations` - AI-powered financial advice
- `POST /what-if` - Scenario analysis

## Development

### Running Tests
```bash
# Backend tests (if implemented)
cd backend
python -m pytest

# Frontend tests
cd frontend
npm test
```

### Code Structure
```
personal_finance_advisor/
├── backend/
│   ├── main.py              # FastAPI application
│   ├── database.py          # SQLAlchemy models
│   ├── security.py          # Authentication & encryption
│   ├── ml_engine.py         # ML categorization
│   ├── recommendations.py   # AI recommendation engine
│   ├── models.py           # Pydantic schemas
│   └── seed_database.py    # Sample data loader
├── frontend/
│   ├── src/
│   │   ├── pages/          # React page components
│   │   ├── components/     # Reusable UI components
│   │   ├── api/           # API client
│   │   └── store/         # State management
│   └── public/
├── sample_data.csv         # Sample transaction data
└── requirements.txt        # Python dependencies
```

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## Support

For issues and questions:
- Check existing documentation
- Review API docs at `/docs`
- Create an issue with detailed reproduction steps

## License

MIT License - see LICENSE file for details.

## Disclaimer

This application is for educational and personal use. Always consult with qualified financial advisors for important financial decisions. The AI recommendations are based on patterns in your data and should not be considered professional financial advice.