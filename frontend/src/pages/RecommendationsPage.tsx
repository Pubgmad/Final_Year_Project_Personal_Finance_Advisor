import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { recommendationApi } from '../api/client';
import { LightBulbIcon, ExclamationTriangleIcon, InformationCircleIcon } from '@heroicons/react/24/outline';

const RecommendationsPage: React.FC = () => {
  const { data: recommendations, isLoading } = useQuery({
    queryKey: ['recommendations'],
    queryFn: recommendationApi.list,
  });

  const getPriorityIcon = (priority: string) => {
    switch (priority) {
      case 'high':
        return <ExclamationTriangleIcon className="h-5 w-5 text-red-500" />;
      case 'medium':
        return <InformationCircleIcon className="h-5 w-5 text-yellow-500" />;
      case 'low':
        return <LightBulbIcon className="h-5 w-5 text-blue-500" />;
      default:
        return <LightBulbIcon className="h-5 w-5 text-gray-500" />;
    }
  };

  const getPriorityBadgeColor = (priority: string) => {
    switch (priority) {
      case 'high':
        return 'bg-red-100 text-red-800';
      case 'medium':
        return 'bg-yellow-100 text-yellow-800';
      case 'low':
        return 'bg-blue-100 text-blue-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const getTypeIcon = (type: string) => {
    switch (type) {
      case 'savings':
        return '💰';
      case 'investment':
        return '📈';
      case 'budget':
        return '📊';
      case 'debt':
        return '⚠️';
      case 'onboarding':
        return '🎯';
      default:
        return '💡';
    }
  };

  const parseShapValues = (shapValuesStr: string) => {
    try {
      return JSON.parse(shapValuesStr);
    } catch {
      return {};
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-IN', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold text-gray-900">AI Recommendations</h1>
        <p className="mt-1 text-sm text-gray-500">
          Personalized financial advice powered by explainable AI
        </p>
      </div>

      {recommendations?.data && recommendations.data.length > 0 ? (
        <div className="space-y-6">
          {recommendations.data.map((recommendation) => {
            const shapValues = parseShapValues(recommendation.shap_values);
            
            return (
              <div key={recommendation.id} className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
                <div className="p-6">
                  <div className="flex items-start justify-between">
                    <div className="flex items-start space-x-3">
                      <div className="flex-shrink-0">
                        <span className="text-2xl">{getTypeIcon(recommendation.type)}</span>
                      </div>
                      <div className="flex-1">
                        <div className="flex items-center space-x-2">
                          <h3 className="text-lg font-semibold text-gray-900">
                            {recommendation.title}
                          </h3>
                          <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getPriorityBadgeColor(recommendation.priority)}`}>
                            {recommendation.priority}
                          </span>
                        </div>
                        <p className="mt-2 text-gray-700 leading-relaxed">
                          {recommendation.description}
                        </p>
                      </div>
                    </div>
                    <div className="flex-shrink-0 flex items-center space-x-2">
                      {getPriorityIcon(recommendation.priority)}
                      <span className="text-xs text-gray-500">
                        {formatDate(recommendation.created_at)}
                      </span>
                    </div>
                  </div>

                  {/* Evidence Section */}
                  {recommendation.evidence && (
                    <div className="mt-4 p-3 bg-blue-50 rounded-md">
                      <h4 className="text-sm font-medium text-blue-900 mb-1">Evidence</h4>
                      <p className="text-sm text-blue-800">{recommendation.evidence}</p>
                    </div>
                  )}

                  {/* SHAP Explanation Section */}
                  {Object.keys(shapValues).length > 0 && (
                    <div className="mt-4">
                      <h4 className="text-sm font-medium text-gray-900 mb-2">AI Explanation</h4>
                      <div className="bg-gray-50 rounded-md p-3">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                          {Object.entries(shapValues).map(([feature, value]) => {
                            if (typeof value === 'number') {
                              const isPositive = value > 0;
                              const magnitude = Math.abs(value);
                              
                              return (
                                <div key={feature} className="flex items-center justify-between text-xs">
                                  <span className="text-gray-600 capitalize">
                                    {feature.replace(/_/g, ' ')}
                                  </span>
                                  <div className="flex items-center space-x-2">
                                    <div className="w-16 bg-gray-200 rounded-full h-1">
                                      <div
                                        className={`h-1 rounded-full ${isPositive ? 'bg-green-500' : 'bg-red-500'}`}
                                        style={{ width: `${magnitude * 100}%` }}
                                      ></div>
                                    </div>
                                    <span className={`font-medium ${isPositive ? 'text-green-600' : 'text-red-600'}`}>
                                      {isPositive ? '+' : ''}{value.toFixed(2)}
                                    </span>
                                  </div>
                                </div>
                              );
                            }
                            return null;
                          })}
                        </div>
                        <p className="text-xs text-gray-500 mt-2">
                          Positive values increase recommendation confidence, negative values decrease it.
                        </p>
                      </div>
                    </div>
                  )}

                  {/* Action Buttons */}
                  <div className="mt-4 flex justify-end space-x-2">
                    {recommendation.type === 'budget' && (
                      <button className="inline-flex items-center px-3 py-1 border border-gray-300 shadow-sm text-xs font-medium rounded text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500">
                        Set Budget
                      </button>
                    )}
                    {recommendation.type === 'investment' && (
                      <button className="inline-flex items-center px-3 py-1 border border-gray-300 shadow-sm text-xs font-medium rounded text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500">
                        Learn More
                      </button>
                    )}
                    <button className="inline-flex items-center px-3 py-1 border border-transparent text-xs font-medium rounded text-white bg-primary-600 hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500">
                      Mark as Done
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="text-center py-12">
          <LightBulbIcon className="mx-auto h-12 w-12 text-gray-400" />
          <h3 className="mt-2 text-sm font-medium text-gray-900">No recommendations yet</h3>
          <p className="mt-1 text-sm text-gray-500">
            Upload some transactions and set up your profile to get personalized recommendations.
          </p>
        </div>
      )}

      {/* Info Panel */}
      <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
        <div className="flex">
          <InformationCircleIcon className="flex-shrink-0 h-5 w-5 text-blue-400" />
          <div className="ml-3">
            <h3 className="text-sm font-medium text-blue-800">
              About AI Recommendations
            </h3>
            <div className="mt-2 text-sm text-blue-700">
              <p>
                Our recommendations are generated using machine learning models that analyze your spending patterns, 
                income, and financial goals. Each recommendation comes with explanations showing which factors 
                influenced the AI's decision, making our advice transparent and trustworthy.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default RecommendationsPage;