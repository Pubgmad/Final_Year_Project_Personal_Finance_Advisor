import axios from 'axios';
import { useAuthStore } from '../store/authStore';

const API_BASE_URL = 'http://localhost:8000';

export const apiClient = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

apiClient.interceptors.request.use((config) => {
  const token = useAuthStore.getState().token;
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      useAuthStore.getState().logout();
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

export interface User {
  email: string;
  full_name: string;
}

export interface UserProfile {
  persona: string;
  monthly_income: number;
  age: number;
  risk_appetite: string;
  goals: string[];
}

export interface Transaction {
  id: number;
  date: string;
  description: string;
  amount: number;
  category: string;
  subcategory?: string;
  is_income: boolean;
  is_recurring: boolean;
  confidence_score?: number;
  created_at: string;
}

export interface Budget {
  id: number;
  category: string;
  monthly_limit: number;
  current_spent: number;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface Recommendation {
  id: number;
  type: string;
  title: string;
  description: string;
  priority: string;
  shap_values: string;
  evidence: string;
  is_active: boolean;
  created_at: string;
}

export interface WhatIfRequest {
  income_change: number;
  expense_change: number;
  savings_goal?: number;
  investment_amount?: number;
  risk_level?: string;
}

export interface WhatIfResponse {
  monthly_projection: Array<{
    month: number;
    income: number;
    expenses: number;
    savings: number;
    cumulative_savings: number;
  }>;
  total_savings: number;
  investment_returns: number;
  risk_assessment: string;
  confidence_bands: {
    income_lower: number[];
    income_upper: number[];
    expenses_lower: number[];
    expenses_upper: number[];
  };
  recommendations: string[];
}

export interface Dashboard {
  total_income: number;
  total_expenses: number;
  savings_rate: number;
  categories: Record<string, number>;
  budget_summary: Array<{
    category: string;
    limit: number;
    spent: number;
    remaining: number;
  }>;
}

// Auth APIs
export const authApi = {
  register: (userData: { email: string; password: string; full_name: string }) =>
    apiClient.post('/register', userData),
  
  login: (credentials: { username: string; password: string }) =>
    apiClient.post('/token', credentials, {
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' }
    }),
};

// Profile APIs
export const profileApi = {
  get: (): Promise<{ data: UserProfile }> =>
    apiClient.get('/profile'),
  
  create: (profile: UserProfile) =>
    apiClient.post('/profile', profile),
};

// Transaction APIs
export const transactionApi = {
  upload: (file: File) => {
    const formData = new FormData();
    formData.append('file', file);
    return apiClient.post('/upload-transactions', formData, {
      headers: { 'Content-Type': 'multipart/form-data' }
    });
  },
  
  list: (skip = 0, limit = 100): Promise<{ data: Transaction[] }> =>
    apiClient.get(`/transactions?skip=${skip}&limit=${limit}`),
};

// Budget APIs
export const budgetApi = {
  list: (): Promise<{ data: Budget[] }> =>
    apiClient.get('/budgets'),
  
  create: (category: string, monthly_limit: number) =>
    apiClient.post('/budgets', null, { params: { category, monthly_limit } }),
};

// Recommendation APIs
export const recommendationApi = {
  list: (): Promise<{ data: Recommendation[] }> =>
    apiClient.get('/recommendations'),
};

// What-if APIs
export const whatIfApi = {
  analyze: (request: WhatIfRequest): Promise<{ data: WhatIfResponse }> =>
    apiClient.post('/what-if', request),
};

// Dashboard APIs
export const dashboardApi = {
  get: (): Promise<{ data: Dashboard }> =>
    apiClient.get('/dashboard'),
};