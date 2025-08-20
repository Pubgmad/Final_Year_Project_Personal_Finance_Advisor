import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { dashboardApi } from '../api/client';
import { PieChart, Pie, Cell, ResponsiveContainer, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend } from 'recharts';
import { ArrowUpIcon, ArrowDownIcon, TrendingUpIcon, ChartBarIcon, SparklesIcon, EyeIcon, ArrowTrendingUpIcon, BanknotesIcon } from '@heroicons/react/24/outline';

const DashboardPage: React.FC = () => {
  const { data: dashboard, isLoading } = useQuery({
    queryKey: ['dashboard'],
    queryFn: dashboardApi.get,
  });

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center animate-fade-in">
          <div className="relative">
            <div className="w-16 h-16 loading-spinner mx-auto mb-4"></div>
            <div className="absolute inset-0 flex items-center justify-center">
              <SparklesIcon className="w-6 h-6 text-primary-600 animate-pulse-soft" />
            </div>
          </div>
          <p className="text-neutral-600 font-medium">Loading your financial insights...</p>
          <div className="mt-2 flex space-x-1 justify-center">
            <div className="w-2 h-2 bg-primary-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }}></div>
            <div className="w-2 h-2 bg-primary-500 rounded-full animate-bounce" style={{ animationDelay: '150ms' }}></div>
            <div className="w-2 h-2 bg-primary-600 rounded-full animate-bounce" style={{ animationDelay: '300ms' }}></div>
          </div>
        </div>
      </div>
    );
  }

  if (!dashboard?.data) {
    return (
      <div className="min-h-screen flex items-center justify-center animate-fade-in">
        <div className="text-center max-w-md mx-auto">
          <div className="w-24 h-24 bg-gradient-to-br from-primary-100 to-primary-200 rounded-full flex items-center justify-center mx-auto mb-6 shadow-soft">
            <ChartBarIcon className="w-12 h-12 text-primary-600" />
          </div>
          <h3 className="text-xl font-semibold text-neutral-900 mb-2">Welcome to FinanceAI</h3>
          <p className="text-neutral-600 mb-6">
            Upload your transactions to unlock personalized insights and AI-powered recommendations.
          </p>
          <div className="bg-gradient-to-r from-primary-50 to-primary-100 rounded-2xl p-6 border border-primary-200">
            <div className="flex items-center justify-center space-x-2 text-primary-700 mb-2">
              <SparklesIcon className="w-5 h-5" />
              <span className="font-medium">Getting Started</span>
            </div>
            <p className="text-sm text-primary-600">
              Navigate to Transactions and upload your CSV file to begin your financial journey.
            </p>
          </div>
        </div>
      </div>
    );
  }

  const { total_income, total_expenses, savings_rate, categories, budget_summary } = dashboard.data;

  const categoryData = Object.entries(categories).map(([category, amount]) => ({
    name: category,
    value: amount,
  }));

  const budgetData = budget_summary.map(budget => ({
    category: budget.category,
    spent: budget.spent,
    remaining: Math.max(0, budget.remaining),
    limit: budget.limit,
  }));

  const COLORS = [
    '#3b82f6', '#22c55e', '#f59e0b', '#ef4444', 
    '#8b5cf6', '#06b6d4', '#84cc16', '#f97316'
  ];

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(amount);
  };

  const getSavingsRateColor = (rate: number) => {
    if (rate >= 20) return 'text-success-600';
    if (rate >= 10) return 'text-warning-600';
    return 'text-error-600';
  };

  const getSavingsRateBg = (rate: number) => {
    if (rate >= 20) return 'from-success-500 to-success-600';
    if (rate >= 10) return 'from-warning-500 to-warning-600';
    return 'from-error-500 to-error-600';
  };

  return (
    <div className="space-y-8 animate-fade-in">
      {/* Header */}
      <div className="relative">
        <div className="absolute inset-0 bg-gradient-to-r from-primary-500/5 to-primary-600/5 rounded-3xl" />
        <div className="relative p-8 text-center">
          <div className="flex items-center justify-center space-x-3 mb-4">
            <div className="w-12 h-12 bg-gradient-to-br from-primary-500 to-primary-600 rounded-2xl flex items-center justify-center shadow-soft">
              <SparklesIcon className="w-7 h-7 text-white" />
            </div>
            <div>
              <h1 className="text-4xl font-bold text-neutral-900">Financial Dashboard</h1>
              <p className="text-neutral-600 mt-1">Your AI-powered money insights</p>
            </div>
          </div>
          <div className="flex items-center justify-center space-x-2 text-sm text-neutral-500">
            <EyeIcon className="w-4 h-4" />
            <span>Real-time analysis</span>
            <span>•</span>
            <span>Encrypted & secure</span>
          </div>
        </div>
      </div>

      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="group card-hover p-6 bg-gradient-to-br from-white to-success-50 border-success-100">
          <div className="flex items-center justify-between">
            <div className="flex-1">
              <div className="flex items-center space-x-2 mb-2">
                <div className="w-2 h-2 bg-success-500 rounded-full animate-pulse-soft" />
                <p className="text-sm font-semibold text-success-700 uppercase tracking-wide">Income</p>
              </div>
              <p className="text-3xl font-bold text-success-800 mb-1">{formatCurrency(Math.abs(total_income))}</p>
              <p className="text-xs text-success-600">Total earned this period</p>
            </div>
            <div className="w-12 h-12 bg-gradient-to-br from-success-400 to-success-500 rounded-xl flex items-center justify-center shadow-soft group-hover:scale-110 transition-transform">
              <ArrowTrendingUpIcon className="w-6 h-6 text-white" />
            </div>
          </div>
        </div>

        <div className="group card-hover p-6 bg-gradient-to-br from-white to-error-50 border-error-100">
          <div className="flex items-center justify-between">
            <div className="flex-1">
              <div className="flex items-center space-x-2 mb-2">
                <div className="w-2 h-2 bg-error-500 rounded-full animate-pulse-soft" />
                <p className="text-sm font-semibold text-error-700 uppercase tracking-wide">Expenses</p>
              </div>
              <p className="text-3xl font-bold text-error-800 mb-1">{formatCurrency(total_expenses)}</p>
              <p className="text-xs text-error-600">Total spent this period</p>
            </div>
            <div className="w-12 h-12 bg-gradient-to-br from-error-400 to-error-500 rounded-xl flex items-center justify-center shadow-soft group-hover:scale-110 transition-transform">
              <ArrowDownIcon className="w-6 h-6 text-white" />
            </div>
          </div>
        </div>

        <div className="group card-hover p-6 bg-gradient-to-br from-white to-primary-50 border-primary-100">
          <div className="flex items-center justify-between">
            <div className="flex-1">
              <div className="flex items-center space-x-2 mb-2">
                <div className={`w-2 h-2 rounded-full animate-pulse-soft ${savings_rate >= 20 ? 'bg-success-500' : savings_rate >= 10 ? 'bg-warning-500' : 'bg-error-500'}`} />
                <p className="text-sm font-semibold text-primary-700 uppercase tracking-wide">Savings Rate</p>
              </div>
              <p className={`text-3xl font-bold mb-1 ${getSavingsRateColor(savings_rate)}`}>
                {savings_rate.toFixed(1)}%
              </p>
              <p className="text-xs text-primary-600">
                {savings_rate >= 20 ? 'Excellent!' : savings_rate >= 10 ? 'Good progress' : 'Needs improvement'}
              </p>
            </div>
            <div className={`w-12 h-12 bg-gradient-to-br ${getSavingsRateBg(savings_rate)} rounded-xl flex items-center justify-center shadow-soft group-hover:scale-110 transition-transform`}>
              <BanknotesIcon className="w-6 h-6 text-white" />
            </div>
          </div>
        </div>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-8">
        {/* Spending by Category */}
        <div className="card p-8 animate-slide-up">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h2 className="text-xl font-bold text-neutral-900">Spending Breakdown</h2>
              <p className="text-sm text-neutral-500 mt-1">By category analysis</p>
            </div>
            <div className="w-10 h-10 bg-gradient-to-br from-primary-100 to-primary-200 rounded-xl flex items-center justify-center">
              <ChartBarIcon className="w-5 h-5 text-primary-600" />
            </div>
          </div>
          
          {categoryData.length > 0 ? (
            <div className="relative">
              <ResponsiveContainer width="100%" height={350}>
                <PieChart>
                  <Pie
                    data={categoryData}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                    outerRadius={100}
                    innerRadius={40}
                    fill="#8884d8"
                    dataKey="value"
                    stroke="white"
                    strokeWidth={2}
                  >
                    {categoryData.map((entry, index) => (
                      <Cell 
                        key={`cell-${index}`} 
                        fill={COLORS[index % COLORS.length]}
                        className="hover:opacity-80 cursor-pointer"
                      />
                    ))}
                  </Pie>
                  <Tooltip 
                    formatter={(value: number) => [formatCurrency(value), 'Amount']}
                    contentStyle={{
                      backgroundColor: 'white',
                      border: 'none',
                      borderRadius: '12px',
                      boxShadow: '0 4px 25px -5px rgba(0, 0, 0, 0.1)',
                    }}
                  />
                </PieChart>
              </ResponsiveContainer>
              
              {/* Legend */}
              <div className="grid grid-cols-2 gap-2 mt-4">
                {categoryData.slice(0, 6).map((item, index) => (
                  <div key={item.name} className="flex items-center space-x-2">
                    <div 
                      className="w-3 h-3 rounded-full"
                      style={{ backgroundColor: COLORS[index % COLORS.length] }}
                    />
                    <span className="text-xs text-neutral-600 truncate">{item.name}</span>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center h-64 text-neutral-400">
              <ChartBarIcon className="w-16 h-16 mb-4 opacity-50" />
              <p className="font-medium">No spending data</p>
              <p className="text-sm">Upload transactions to see breakdown</p>
            </div>
          )}
        </div>

        {/* Budget Overview */}
        <div className="card p-8 animate-slide-up" style={{ animationDelay: '0.1s' }}>
          <div className="flex items-center justify-between mb-6">
            <div>
              <h2 className="text-xl font-bold text-neutral-900">Budget Progress</h2>
              <p className="text-sm text-neutral-500 mt-1">Monthly limits tracking</p>
            </div>
            <div className="w-10 h-10 bg-gradient-to-br from-success-100 to-success-200 rounded-xl flex items-center justify-center">
              <TrendingUpIcon className="w-5 h-5 text-success-600" />
            </div>
          </div>
          
          {budgetData.length > 0 ? (
            <ResponsiveContainer width="100%" height={350}>
              <BarChart data={budgetData} margin={{ top: 20, right: 30, left: 20, bottom: 80 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                <XAxis 
                  dataKey="category" 
                  tick={{ fontSize: 12, fill: '#64748b' }}
                  angle={-45}
                  textAnchor="end"
                  height={80}
                  stroke="#cbd5e1"
                />
                <YAxis 
                  tickFormatter={(value) => `₹${(value / 1000).toFixed(0)}k`}
                  tick={{ fontSize: 12, fill: '#64748b' }}
                  stroke="#cbd5e1"
                />
                <Tooltip 
                  formatter={(value: number, name: string) => [formatCurrency(value), name]}
                  contentStyle={{
                    backgroundColor: 'white',
                    border: 'none',
                    borderRadius: '12px',
                    boxShadow: '0 4px 25px -5px rgba(0, 0, 0, 0.1)',
                  }}
                />
                <Legend />
                <Bar 
                  dataKey="spent" 
                  stackId="a" 
                  fill="#ef4444" 
                  name="Spent"
                  radius={[0, 0, 4, 4]}
                />
                <Bar 
                  dataKey="remaining" 
                  stackId="a" 
                  fill="#22c55e" 
                  name="Remaining"
                  radius={[4, 4, 0, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <div className="flex flex-col items-center justify-center h-64 text-neutral-400">
              <TrendingUpIcon className="w-16 h-16 mb-4 opacity-50" />
              <p className="font-medium">No budgets set</p>
              <p className="text-sm">Create budgets to track progress</p>
            </div>
          )}
        </div>
      </div>

      {/* Budget Summary Table */}
      {budget_summary.length > 0 && (
        <div className="card animate-slide-up" style={{ animationDelay: '0.2s' }}>
          <div className="p-6 border-b border-neutral-100">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-xl font-bold text-neutral-900">Budget Summary</h2>
                <p className="text-sm text-neutral-500 mt-1">Detailed spending vs limits</p>
              </div>
              <div className="text-xs px-3 py-1 bg-primary-100 text-primary-700 rounded-full font-medium">
                {budget_summary.length} Categories
              </div>
            </div>
          </div>
          <div className="overflow-x-auto">
            <table className="min-w-full">
              <thead>
                <tr className="border-b border-neutral-100">
                  <th className="px-6 py-4 text-left text-xs font-semibold text-neutral-500 uppercase tracking-wider">
                    Category
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-semibold text-neutral-500 uppercase tracking-wider">
                    Budget
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-semibold text-neutral-500 uppercase tracking-wider">
                    Spent
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-semibold text-neutral-500 uppercase tracking-wider">
                    Remaining
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-semibold text-neutral-500 uppercase tracking-wider">
                    Progress
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-50">
                {budget_summary.map((budget, index) => {
                  const progress = (budget.spent / budget.limit) * 100;
                  const isOverBudget = progress > 100;
                  const isWarning = progress > 80;
                  
                  return (
                    <tr key={index} className="hover:bg-neutral-25 transition-colors group">
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center space-x-3">
                          <div className={`w-3 h-3 rounded-full ${isOverBudget ? 'bg-error-400' : isWarning ? 'bg-warning-400' : 'bg-success-400'}`} />
                          <span className="text-sm font-medium text-neutral-900 group-hover:text-primary-600 transition-colors">
                            {budget.category}
                          </span>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-neutral-900">
                        {formatCurrency(budget.limit)}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-neutral-900">
                        {formatCurrency(budget.spent)}
                      </td>
                      <td className={`px-6 py-4 whitespace-nowrap text-sm font-semibold ${
                        isOverBudget ? 'text-error-600' : 'text-success-600'
                      }`}>
                        {formatCurrency(budget.remaining)}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center space-x-3">
                          <div className="flex-1">
                            <div className="progress-bar h-2">
                              <div
                                className={`progress-fill h-full ${
                                  isOverBudget ? 'progress-error' : isWarning ? 'progress-warning' : 'progress-success'
                                }`}
                                style={{ width: `${Math.min(progress, 100)}%` }}
                              />
                            </div>
                          </div>
                          <span className={`text-xs font-semibold min-w-0 ${
                            isOverBudget ? 'text-error-600' : isWarning ? 'text-warning-600' : 'text-success-600'
                          }`}>
                            {progress.toFixed(0)}%
                          </span>
                        </div>
                        {isOverBudget && (
                          <div className="text-2xs text-error-500 mt-1 font-medium">
                            Over by {formatCurrency(budget.spent - budget.limit)}
                          </div>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};

export default DashboardPage;