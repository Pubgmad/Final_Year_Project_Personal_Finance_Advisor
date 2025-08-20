import React from 'react';
import { useForm } from 'react-hook-form';
import { Link, useNavigate } from 'react-router-dom';
import { useMutation } from '@tanstack/react-query';
import { toast } from 'react-hot-toast';
import { authApi } from '../api/client';
import { useAuthStore } from '../store/authStore';
import { SparklesIcon, EyeIcon, EyeSlashIcon, ShieldCheckIcon, LockClosedIcon } from '@heroicons/react/24/outline';

interface LoginForm {
  username: string;
  password: string;
}

const LoginPage: React.FC = () => {
  const navigate = useNavigate();
  const { setToken, setUser } = useAuthStore();
  const { register, handleSubmit, formState: { errors } } = useForm<LoginForm>();
  const [showPassword, setShowPassword] = React.useState(false);

  const loginMutation = useMutation({
    mutationFn: authApi.login,
    onSuccess: (response) => {
      setToken(response.data.access_token);
      // Extract user info from token payload (simplified)
      const email = response.config?.data ? new URLSearchParams(response.config.data).get('username') : '';
      if (email) {
        setUser({ email, full_name: email.split('@')[0] });
      }
      toast.success('Welcome back!', {
        icon: '🎉',
        style: {
          borderRadius: '12px',
          background: '#ffffff',
          color: '#1f2937',
          boxShadow: '0 4px 25px -5px rgba(0, 0, 0, 0.1)',
        }
      });
      navigate('/');
    },
    onError: () => {
      toast.error('Invalid credentials', {
        icon: '🔒',
        style: {
          borderRadius: '12px',
          background: '#ffffff',
          color: '#1f2937',
          boxShadow: '0 4px 25px -5px rgba(0, 0, 0, 0.1)',
        }
      });
    },
  });

  const onSubmit = (data: LoginForm) => {
    loginMutation.mutate(data);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary-50 via-white to-primary-100 flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
      <div className="absolute inset-0 bg-mesh-primary opacity-30" />
      
      <div className="relative max-w-md w-full space-y-8 animate-fade-in">
        {/* Header */}
        <div className="text-center">
          <div className="flex items-center justify-center space-x-3 mb-6">
            <div className="w-12 h-12 bg-gradient-to-br from-primary-500 to-primary-600 rounded-2xl flex items-center justify-center shadow-soft">
              <SparklesIcon className="w-7 h-7 text-white" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-neutral-900">FinanceAI</h1>
              <p className="text-xs text-neutral-500">Smart Money Manager</p>
            </div>
          </div>
          <h2 className="text-3xl font-bold text-neutral-900 mb-2">Welcome back</h2>
          <p className="text-neutral-600">
            Sign in to your secure financial dashboard
          </p>
        </div>

        {/* Demo Credentials Card */}
        <div className="card p-4 bg-gradient-to-r from-primary-50 to-primary-100 border border-primary-200">
          <div className="flex items-center space-x-2 mb-2">
            <ShieldCheckIcon className="w-4 h-4 text-primary-600" />
            <span className="text-xs font-semibold text-primary-700 uppercase tracking-wide">Demo Account</span>
          </div>
          <div className="space-y-1 text-sm text-primary-700">
            <p><span className="font-medium">Email:</span> demo@example.com</p>
            <p><span className="font-medium">Password:</span> password123</p>
          </div>
        </div>

        {/* Form */}
        <form className="space-y-6" onSubmit={handleSubmit(onSubmit)}>
          <div className="space-y-4">
            <div>
              <label htmlFor="username" className="block text-sm font-medium text-neutral-700 mb-2">
                Email address
              </label>
              <input
                {...register('username', { 
                  required: 'Email is required',
                  pattern: {
                    value: /^\S+@\S+$/i,
                    message: 'Invalid email address'
                  }
                })}
                type="email"
                autoComplete="email"
                className="input-field"
                placeholder="Enter your email"
              />
              {errors.username && (
                <p className="mt-2 text-sm text-error-600 animate-slide-down">{errors.username.message}</p>
              )}
            </div>

            <div>
              <label htmlFor="password" className="block text-sm font-medium text-neutral-700 mb-2">
                Password
              </label>
              <div className="relative">
                <input
                  {...register('password', { 
                    required: 'Password is required',
                    minLength: {
                      value: 6,
                      message: 'Password must be at least 6 characters'
                    }
                  })}
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  className="input-field pr-10"
                  placeholder="Enter your password"
                />
                <button
                  type="button"
                  className="absolute inset-y-0 right-0 pr-3 flex items-center"
                  onClick={() => setShowPassword(!showPassword)}
                >
                  {showPassword ? (
                    <EyeSlashIcon className="h-5 w-5 text-neutral-400 hover:text-neutral-600 transition-colors" />
                  ) : (
                    <EyeIcon className="h-5 w-5 text-neutral-400 hover:text-neutral-600 transition-colors" />
                  )}
                </button>
              </div>
              {errors.password && (
                <p className="mt-2 text-sm text-error-600 animate-slide-down">{errors.password.message}</p>
              )}
            </div>
          </div>

          <button
            type="submit"
            disabled={loginMutation.isPending}
            className="btn-primary w-full group"
          >
            <div className="flex items-center justify-center space-x-2">
              {loginMutation.isPending ? (
                <>
                  <div className="w-4 h-4 loading-spinner" />
                  <span>Signing in...</span>
                </>
              ) : (
                <>
                  <LockClosedIcon className="w-4 h-4 group-hover:scale-110 transition-transform" />
                  <span>Sign in</span>
                </>
              )}
            </div>
          </button>

          <div className="text-center">
            <Link
              to="/register"
              className="btn-ghost text-sm"
            >
              Don't have an account? <span className="font-semibold text-primary-600">Sign up</span>
            </Link>
          </div>
        </form>

        {/* Features */}
        <div className="grid grid-cols-3 gap-4 pt-6 border-t border-neutral-200">
          {[
            { icon: ShieldCheckIcon, text: 'Secure' },
            { icon: SparklesIcon, text: 'AI-Powered' },
            { icon: EyeIcon, text: 'Private' }
          ].map((feature, index) => (
            <div key={index} className="text-center group">
              <div className="w-8 h-8 bg-neutral-100 rounded-lg flex items-center justify-center mx-auto mb-2 group-hover:bg-primary-100 transition-colors">
                <feature.icon className="w-4 h-4 text-neutral-500 group-hover:text-primary-600 transition-colors" />
              </div>
              <span className="text-xs text-neutral-500 font-medium">{feature.text}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default LoginPage;