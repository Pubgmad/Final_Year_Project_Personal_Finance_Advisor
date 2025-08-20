import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { profileApi, UserProfile } from '../api/client';
import { useForm } from 'react-hook-form';
import { toast } from 'react-hot-toast';
import { UserIcon, PencilIcon } from '@heroicons/react/24/outline';

const ProfilePage: React.FC = () => {
  const [isEditing, setIsEditing] = useState(false);
  const queryClient = useQueryClient();

  const { data: profile, isLoading } = useQuery({
    queryKey: ['profile'],
    queryFn: profileApi.get,
    retry: false,
  });

  const { register, handleSubmit, reset, formState: { errors } } = useForm<UserProfile>({
    defaultValues: profile?.data,
  });

  const createMutation = useMutation({
    mutationFn: profileApi.create,
    onSuccess: () => {
      toast.success('Profile created successfully!');
      setIsEditing(false);
      queryClient.invalidateQueries({ queryKey: ['profile'] });
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.detail || 'Failed to create profile');
    },
  });

  React.useEffect(() => {
    if (profile?.data) {
      reset(profile.data);
    }
  }, [profile?.data, reset]);

  const onSubmit = (data: UserProfile) => {
    createMutation.mutate(data);
  };

  const personas = [
    {
      value: 'student',
      label: 'Student',
      description: 'Focus on education budgeting and small-ticket savings',
    },
    {
      value: 'freelancer',
      label: 'Freelancer',
      description: 'Handle income volatility and build emergency funds',
    },
    {
      value: 'professional',
      label: 'Professional',
      description: 'Optimize savings rate and investment portfolio',
    },
    {
      value: 'smb',
      label: 'Small Business Owner',
      description: 'Separate business and personal finances',
    },
  ];

  const riskLevels = [
    { value: 'low', label: 'Low Risk', description: 'Conservative approach with stable returns' },
    { value: 'medium', label: 'Medium Risk', description: 'Balanced approach with moderate returns' },
    { value: 'high', label: 'High Risk', description: 'Aggressive approach with potentially high returns' },
  ];

  const commonGoals = [
    'Emergency Fund',
    'House Down Payment',
    'Retirement Planning',
    'Education Fund',
    'Travel Fund',
    'Investment Portfolio',
    'Debt Repayment',
    'Business Investment',
  ];

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
      </div>
    );
  }

  const hasProfile = profile?.data;

  return (
    <div className="space-y-8">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Profile</h1>
          <p className="mt-1 text-sm text-gray-500">
            {hasProfile ? 'Manage your financial profile and preferences' : 'Create your financial profile to get personalized recommendations'}
          </p>
        </div>
        {hasProfile && !isEditing && (
          <button
            onClick={() => setIsEditing(true)}
            className="inline-flex items-center px-4 py-2 border border-gray-300 shadow-sm text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500"
          >
            <PencilIcon className="h-4 w-4 mr-2" />
            Edit Profile
          </button>
        )}
      </div>

      {hasProfile && !isEditing ? (
        // Display Profile
        <div className="bg-white shadow rounded-lg">
          <div className="px-6 py-4 border-b border-gray-200">
            <h2 className="text-lg font-semibold text-gray-900">Your Financial Profile</h2>
          </div>
          <div className="px-6 py-4 space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <h3 className="text-sm font-medium text-gray-500">Persona</h3>
                <p className="mt-1 text-lg text-gray-900 capitalize">{profile.data.persona}</p>
                <p className="text-sm text-gray-600">
                  {personas.find(p => p.value === profile.data.persona)?.description}
                </p>
              </div>
              <div>
                <h3 className="text-sm font-medium text-gray-500">Monthly Income</h3>
                <p className="mt-1 text-lg text-gray-900">
                  ₹{profile.data.monthly_income.toLocaleString('en-IN')}
                </p>
              </div>
              <div>
                <h3 className="text-sm font-medium text-gray-500">Age</h3>
                <p className="mt-1 text-lg text-gray-900">{profile.data.age} years</p>
              </div>
              <div>
                <h3 className="text-sm font-medium text-gray-500">Risk Appetite</h3>
                <p className="mt-1 text-lg text-gray-900 capitalize">{profile.data.risk_appetite}</p>
                <p className="text-sm text-gray-600">
                  {riskLevels.find(r => r.value === profile.data.risk_appetite)?.description}
                </p>
              </div>
            </div>
            
            {profile.data.goals && profile.data.goals.length > 0 && (
              <div>
                <h3 className="text-sm font-medium text-gray-500 mb-2">Financial Goals</h3>
                <div className="flex flex-wrap gap-2">
                  {profile.data.goals.map((goal, index) => (
                    <span
                      key={index}
                      className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-primary-100 text-primary-800"
                    >
                      {goal}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      ) : (
        // Create/Edit Profile Form
        <div className="bg-white shadow rounded-lg">
          <div className="px-6 py-4 border-b border-gray-200">
            <h2 className="text-lg font-semibold text-gray-900">
              {hasProfile ? 'Edit Profile' : 'Create Your Financial Profile'}
            </h2>
          </div>
          <form onSubmit={handleSubmit(onSubmit)} className="px-6 py-4 space-y-6">
            {/* Persona Selection */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-3">
                What describes you best?
              </label>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {personas.map((persona) => (
                  <label key={persona.value} className="relative">
                    <input
                      {...register('persona', { required: 'Please select a persona' })}
                      type="radio"
                      value={persona.value}
                      className="sr-only peer"
                    />
                    <div className="border border-gray-300 rounded-lg p-4 cursor-pointer peer-checked:border-primary-500 peer-checked:bg-primary-50 hover:bg-gray-50">
                      <h3 className="font-medium text-gray-900">{persona.label}</h3>
                      <p className="text-sm text-gray-600 mt-1">{persona.description}</p>
                    </div>
                  </label>
                ))}
              </div>
              {errors.persona && (
                <p className="mt-1 text-sm text-red-600">{errors.persona.message}</p>
              )}
            </div>

            {/* Basic Information */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Monthly Income (₹)
                </label>
                <input
                  {...register('monthly_income', { 
                    required: 'Monthly income is required',
                    min: { value: 1, message: 'Income must be greater than 0' }
                  })}
                  type="number"
                  className="w-full border-gray-300 rounded-md shadow-sm focus:ring-primary-500 focus:border-primary-500 sm:text-sm"
                  placeholder="50000"
                />
                {errors.monthly_income && (
                  <p className="mt-1 text-sm text-red-600">{errors.monthly_income.message}</p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Age
                </label>
                <input
                  {...register('age', { 
                    required: 'Age is required',
                    min: { value: 18, message: 'Must be at least 18 years old' },
                    max: { value: 100, message: 'Must be less than 100 years old' }
                  })}
                  type="number"
                  className="w-full border-gray-300 rounded-md shadow-sm focus:ring-primary-500 focus:border-primary-500 sm:text-sm"
                  placeholder="25"
                />
                {errors.age && (
                  <p className="mt-1 text-sm text-red-600">{errors.age.message}</p>
                )}
              </div>
            </div>

            {/* Risk Appetite */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-3">
                Risk Appetite
              </label>
              <div className="space-y-3">
                {riskLevels.map((risk) => (
                  <label key={risk.value} className="relative flex items-start">
                    <input
                      {...register('risk_appetite', { required: 'Please select risk appetite' })}
                      type="radio"
                      value={risk.value}
                      className="focus:ring-primary-500 h-4 w-4 text-primary-600 border-gray-300"
                    />
                    <div className="ml-3">
                      <span className="block text-sm font-medium text-gray-900">{risk.label}</span>
                      <span className="block text-sm text-gray-600">{risk.description}</span>
                    </div>
                  </label>
                ))}
              </div>
              {errors.risk_appetite && (
                <p className="mt-1 text-sm text-red-600">{errors.risk_appetite.message}</p>
              )}
            </div>

            {/* Financial Goals */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-3">
                Financial Goals (Select all that apply)
              </label>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                {commonGoals.map((goal) => (
                  <label key={goal} className="relative flex items-center">
                    <input
                      {...register('goals')}
                      type="checkbox"
                      value={goal}
                      className="focus:ring-primary-500 h-4 w-4 text-primary-600 border-gray-300 rounded"
                    />
                    <span className="ml-2 text-sm text-gray-900">{goal}</span>
                  </label>
                ))}
              </div>
            </div>

            {/* Submit Buttons */}
            <div className="flex justify-end space-x-3 pt-6">
              {isEditing && (
                <button
                  type="button"
                  onClick={() => {
                    setIsEditing(false);
                    reset(profile?.data);
                  }}
                  className="px-4 py-2 border border-gray-300 rounded-md text-sm font-medium text-gray-700 hover:bg-gray-50"
                >
                  Cancel
                </button>
              )}
              <button
                type="submit"
                disabled={createMutation.isPending}
                className="px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-primary-600 hover:bg-primary-700 disabled:opacity-50"
              >
                {createMutation.isPending 
                  ? (hasProfile ? 'Updating...' : 'Creating...') 
                  : (hasProfile ? 'Update Profile' : 'Create Profile')
                }
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Profile Tips */}
      <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
        <div className="flex">
          <UserIcon className="flex-shrink-0 h-5 w-5 text-blue-400" />
          <div className="ml-3">
            <h3 className="text-sm font-medium text-blue-800">
              Why we need this information
            </h3>
            <div className="mt-2 text-sm text-blue-700">
              <p>
                Your profile helps our AI provide personalized financial recommendations. 
                All information is encrypted and stored securely. You can update your profile 
                anytime as your financial situation changes.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProfilePage;