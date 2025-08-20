import React, { useState } from 'react';
import { useMutation } from '@tanstack/react-query';
import { whatIfApi, WhatIfRequest, WhatIfResponse } from '../api/client';
import { toast } from 'react-hot-toast';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, Area, AreaChart } from 'recharts';
import { BeakerIcon, TrendingUpIcon, TrendingDownIcon } from '@heroicons/react/24/outline';

const WhatIfPage: React.FC = () => {
  const [scenario, setScenario] = useState<WhatIfRequest>({
    income_change: 0,
    expense_change: 0,
    savings_goal: undefined,
    investment_amount: undefined,
    risk_level: 'medium',
  });
  const [results, setResults] = useState<WhatIfResponse | null>(null);

  const analyzeMutation = useMutation({
    mutationFn: whatIfApi.analyze,
    onSuccess: (response) => {
      setResults(response.data);
      toast.success('Analysis complete!');
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.detail || 'Analysis failed');
    },
  });

  const handleInputChange = (field: keyof WhatIfRequest, value: number | string) => {
    setScenario(prev => ({
      ...prev,
      [field]: typeof value === 'string' ? value : value,
    }));
  };

  const handleAnalyze = () => {
    analyzeMutation.mutate(scenario);
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(amount);
  };

  const getProjectionData = () => {
    if (!results) return [];
    
    return results.monthly_projection.map((month, index) => ({
      month: `Month ${month.month}`,
      income: month.income,
      expenses: month.expenses,
      savings: month.savings,
      cumulative_savings: month.cumulative_savings,
      income_lower: results.confidence_bands.income_lower[index],
      income_upper: results.confidence_bands.income_upper[index],
      expenses_lower: results.confidence_bands.expenses_lower[index],
      expenses_upper: results.confidence_bands.expenses_upper[index],
    }));
  };

  const projectionData = getProjectionData();

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold text-gray-900">What-If Analysis</h1>
        <p className="mt-1 text-sm text-gray-500">
          Simulate different financial scenarios and see their impact on your future
        </p>
      </div>

      {/* Scenario Inputs */}
      <div className="bg-white rounded-lg shadow p-6">
        <h2 className="text-lg font-semibold text-gray-900 mb-4">Scenario Configuration</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Income Change (%)
            </label>
            <div className="relative">
              <input
                type="range"
                min="-50"
                max="100"
                step="5"
                value={scenario.income_change}
                onChange={(e) => handleInputChange('income_change', parseInt(e.target.value))}
                className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer slider"
              />
              <div className="flex justify-between text-xs text-gray-500 mt-1">
                <span>-50%</span>
                <span className="font-medium text-gray-900">
                  {scenario.income_change > 0 ? '+' : ''}{scenario.income_change}%
                </span>
                <span>+100%</span>
              </div>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Expense Change (%)
            </label>
            <div className="relative">
              <input
                type="range"
                min="-50"
                max="100"
                step="5"
                value={scenario.expense_change}
                onChange={(e) => handleInputChange('expense_change', parseInt(e.target.value))}
                className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer slider"
              />
              <div className="flex justify-between text-xs text-gray-500 mt-1">
                <span>-50%</span>
                <span className="font-medium text-gray-900">
                  {scenario.expense_change > 0 ? '+' : ''}{scenario.expense_change}%
                </span>
                <span>+100%</span>
              </div>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Risk Level
            </label>
            <select
              value={scenario.risk_level}
              onChange={(e) => handleInputChange('risk_level', e.target.value)}
              className="w-full border-gray-300 rounded-md shadow-sm focus:ring-primary-500 focus:border-primary-500 sm:text-sm"
            >
              <option value="low">Low Risk (8% returns)</option>
              <option value="medium">Medium Risk (12% returns)</option>
              <option value="high">High Risk (16% returns)</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Monthly Savings Goal (₹)
            </label>
            <input
              type="number"
              value={scenario.savings_goal || ''}
              onChange={(e) => handleInputChange('savings_goal', e.target.value ? parseFloat(e.target.value) : undefined)}
              placeholder="Optional"
              className="w-full border-gray-300 rounded-md shadow-sm focus:ring-primary-500 focus:border-primary-500 sm:text-sm"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Monthly Investment (₹)
            </label>
            <input
              type="number"
              value={scenario.investment_amount || ''}
              onChange={(e) => handleInputChange('investment_amount', e.target.value ? parseFloat(e.target.value) : undefined)}
              placeholder="Optional"
              className="w-full border-gray-300 rounded-md shadow-sm focus:ring-primary-500 focus:border-primary-500 sm:text-sm"
            />
          </div>

          <div className="flex items-end">
            <button
              onClick={handleAnalyze}
              disabled={analyzeMutation.isPending}
              className="w-full flex items-center justify-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-primary-600 hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500 disabled:opacity-50"
            >
              <BeakerIcon className="h-4 w-4 mr-2" />
              {analyzeMutation.isPending ? 'Analyzing...' : 'Run Analysis'}
            </button>
          </div>
        </div>
      </div>

      {/* Results */}
      {results && (
        <div className="space-y-6">
          {/* Summary Cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="bg-white rounded-lg shadow p-6">
              <div className="flex items-center">
                <div className="flex-1">
                  <p className="text-sm font-medium text-gray-500">Total Savings (12 months)</p>
                  <p className="text-2xl font-bold text-green-600">
                    {formatCurrency(results.total_savings)}
                  </p>
                </div>
                <TrendingUpIcon className="h-8 w-8 text-green-500" />
              </div>
            </div>

            <div className="bg-white rounded-lg shadow p-6">
              <div className="flex items-center">
                <div className="flex-1">
                  <p className="text-sm font-medium text-gray-500">Investment Returns</p>
                  <p className="text-2xl font-bold text-primary-600">
                    {formatCurrency(results.investment_returns)}
                  </p>
                </div>
                <TrendingUpIcon className="h-8 w-8 text-primary-500" />
              </div>
            </div>

            <div className="bg-white rounded-lg shadow p-6">
              <div className="flex items-center">
                <div className="flex-1">
                  <p className="text-sm font-medium text-gray-500">Risk Assessment</p>
                  <p className="text-lg font-bold text-gray-900">{results.risk_assessment}</p>
                </div>
                <div className={`h-3 w-3 rounded-full ${
                  results.risk_assessment.includes('Low') ? 'bg-green-500' :
                  results.risk_assessment.includes('Medium') ? 'bg-yellow-500' : 'bg-red-500'
                }`} />
              </div>
            </div>
          </div>

          {/* Monthly Projection Chart */}
          <div className="bg-white rounded-lg shadow p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">12-Month Projection</h3>
            <ResponsiveContainer width="100%" height={400}>
              <AreaChart data={projectionData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="month" />
                <YAxis tickFormatter={(value) => `₹${(value / 1000).toFixed(0)}k`} />
                <Tooltip 
                  formatter={(value: number) => formatCurrency(value)}
                  labelFormatter={(label) => `Period: ${label}`}
                />
                <Legend />
                <Area
                  type="monotone"
                  dataKey="income"
                  stackId="1"
                  stroke="#10b981"
                  fill="#10b981"
                  fillOpacity={0.6}
                  name="Income"
                />
                <Area
                  type="monotone"
                  dataKey="expenses"
                  stackId="2"
                  stroke="#ef4444"
                  fill="#ef4444"
                  fillOpacity={0.6}
                  name="Expenses"
                />
                <Line
                  type="monotone"
                  dataKey="cumulative_savings"
                  stroke="#3b82f6"
                  strokeWidth={3}
                  dot={{ fill: '#3b82f6' }}
                  name="Cumulative Savings"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>

          {/* Confidence Bands Chart */}
          <div className="bg-white rounded-lg shadow p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Confidence Bands</h3>
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={projectionData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="month" />
                <YAxis tickFormatter={(value) => `₹${(value / 1000).toFixed(0)}k`} />
                <Tooltip formatter={(value: number) => formatCurrency(value)} />
                <Legend />
                <Area
                  type="monotone"
                  dataKey="income_upper"
                  stroke="none"
                  fill="#10b981"
                  fillOpacity={0.2}
                  name="Income Range"
                />
                <Area
                  type="monotone"
                  dataKey="income_lower"
                  stroke="none"
                  fill="#ffffff"
                  fillOpacity={1}
                />
                <Line
                  type="monotone"
                  dataKey="income"
                  stroke="#10b981"
                  strokeWidth={2}
                  name="Expected Income"
                />
                <Area
                  type="monotone"
                  dataKey="expenses_upper"
                  stroke="none"
                  fill="#ef4444"
                  fillOpacity={0.2}
                  name="Expense Range"
                />
                <Area
                  type="monotone"
                  dataKey="expenses_lower"
                  stroke="none"
                  fill="#ffffff"
                  fillOpacity={1}
                />
                <Line
                  type="monotone"
                  dataKey="expenses"
                  stroke="#ef4444"
                  strokeWidth={2}
                  name="Expected Expenses"
                />
              </LineChart>
            </ResponsiveContainer>
          </div>

          {/* Recommendations */}
          {results.recommendations.length > 0 && (
            <div className="bg-white rounded-lg shadow p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Recommendations</h3>
              <ul className="space-y-3">
                {results.recommendations.map((recommendation, index) => (
                  <li key={index} className="flex items-start space-x-3">
                    <div className="flex-shrink-0 w-6 h-6 bg-primary-100 rounded-full flex items-center justify-center">
                      <span className="text-xs font-medium text-primary-600">{index + 1}</span>
                    </div>
                    <p className="text-sm text-gray-700">{recommendation}</p>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}

      {/* Help Text */}
      <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
        <div className="flex">
          <BeakerIcon className="flex-shrink-0 h-5 w-5 text-yellow-400" />
          <div className="ml-3">
            <h3 className="text-sm font-medium text-yellow-800">
              How to use What-If Analysis
            </h3>
            <div className="mt-2 text-sm text-yellow-700">
              <p>
                Adjust the sliders and inputs above to simulate different scenarios. 
                The analysis will show you how changes in income, expenses, and investment 
                strategy might affect your financial future over the next 12 months.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default WhatIfPage;