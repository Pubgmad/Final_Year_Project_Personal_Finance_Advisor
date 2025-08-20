import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useAuthStore } from '../store/authStore';
import {
  HomeIcon,
  CreditCardIcon,
  ChartBarIcon,
  LightBulbIcon,
  BeakerIcon,
  UserIcon,
  ArrowRightOnRectangleIcon,
  Bars3Icon,
  XMarkIcon,
  SparklesIcon,
} from '@heroicons/react/24/outline';
import {
  HomeIcon as HomeIconSolid,
  CreditCardIcon as CreditCardIconSolid,
  ChartBarIcon as ChartBarIconSolid,
  LightBulbIcon as LightBulbIconSolid,
  BeakerIcon as BeakerIconSolid,
  UserIcon as UserIconSolid,
} from '@heroicons/react/24/solid';
import clsx from 'clsx';

interface LayoutProps {
  children: React.ReactNode;
}

const Layout: React.FC<LayoutProps> = ({ children }) => {
  const { user, logout } = useAuthStore();
  const location = useLocation();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const navigation = [
    { 
      name: 'Dashboard', 
      href: '/', 
      icon: HomeIcon, 
      iconSolid: HomeIconSolid,
      description: 'Overview & insights'
    },
    { 
      name: 'Transactions', 
      href: '/transactions', 
      icon: CreditCardIcon, 
      iconSolid: CreditCardIconSolid,
      description: 'Manage spending'
    },
    { 
      name: 'Budgets', 
      href: '/budgets', 
      icon: ChartBarIcon, 
      iconSolid: ChartBarIconSolid,
      description: 'Track limits'
    },
    { 
      name: 'Recommendations', 
      href: '/recommendations', 
      icon: LightBulbIcon, 
      iconSolid: LightBulbIconSolid,
      description: 'AI-powered advice'
    },
    { 
      name: 'What-If Analysis', 
      href: '/what-if', 
      icon: BeakerIcon, 
      iconSolid: BeakerIconSolid,
      description: 'Scenario planning'
    },
    { 
      name: 'Profile', 
      href: '/profile', 
      icon: UserIcon, 
      iconSolid: UserIconSolid,
      description: 'Personal settings'
    },
  ];

  const Sidebar = ({ mobile = false }) => (
    <div className="flex flex-col h-full">
      {/* Header */}
      <div className="flex items-center justify-between p-6 border-b border-neutral-100">
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 bg-gradient-to-br from-primary-500 to-primary-600 rounded-xl flex items-center justify-center shadow-soft">
            <SparklesIcon className="w-6 h-6 text-white" />
          </div>
          <div>
            <h1 className="text-lg font-bold text-neutral-900">FinanceAI</h1>
            <p className="text-xs text-neutral-500">Smart Money Manager</p>
          </div>
        </div>
        {mobile && (
          <button
            onClick={() => setSidebarOpen(false)}
            className="p-2 rounded-lg text-neutral-400 hover:text-neutral-600 hover:bg-neutral-100 transition-colors"
          >
            <XMarkIcon className="w-5 h-5" />
          </button>
        )}
      </div>
      
      {/* Navigation */}
      <nav className="flex-1 px-4 py-6 space-y-2 scrollbar-custom overflow-y-auto">
        {navigation.map((item) => {
          const isActive = location.pathname === item.href;
          const IconComponent = isActive ? item.iconSolid : item.icon;
          
          return (
            <Link
              key={item.name}
              to={item.href}
              onClick={mobile ? () => setSidebarOpen(false) : undefined}
              className={clsx(
                'group flex items-center rounded-xl px-4 py-3 text-sm font-medium transition-all duration-200',
                isActive
                  ? 'nav-link-active animate-slide-up'
                  : 'nav-link-inactive hover:transform hover:scale-105'
              )}
            >
              <IconComponent
                className={clsx(
                  'mr-4 h-5 w-5 flex-shrink-0 transition-all duration-200',
                  isActive 
                    ? 'text-white drop-shadow-sm' 
                    : 'text-neutral-400 group-hover:text-primary-500 group-hover:scale-110'
                )}
              />
              <div className="flex flex-col">
                <span className="font-medium">{item.name}</span>
                <span className={clsx(
                  'text-xs transition-colors',
                  isActive ? 'text-white/80' : 'text-neutral-400 group-hover:text-neutral-500'
                )}>
                  {item.description}
                </span>
              </div>
              {isActive && (
                <div className="ml-auto w-1.5 h-1.5 bg-white rounded-full animate-pulse-soft" />
              )}
            </Link>
          );
        })}
      </nav>

      {/* User Profile */}
      <div className="p-4 border-t border-neutral-100">
        <div className="card p-4 bg-gradient-to-br from-neutral-50 to-white">
          <div className="flex items-center">
            <div className="relative">
              <div className="h-10 w-10 bg-gradient-to-br from-primary-400 to-primary-600 rounded-full flex items-center justify-center shadow-soft">
                <span className="text-sm font-semibold text-white">
                  {user?.full_name?.charAt(0)?.toUpperCase() || 'U'}
                </span>
              </div>
              <div className="absolute -bottom-0.5 -right-0.5 w-3 h-3 bg-success-400 rounded-full border-2 border-white animate-pulse-soft" />
            </div>
            <div className="ml-3 flex-1 min-w-0">
              <p className="text-sm font-semibold text-neutral-900 truncate">
                {user?.full_name || 'User'}
              </p>
              <p className="text-xs text-neutral-500 truncate">{user?.email}</p>
            </div>
            <button
              onClick={logout}
              className="ml-2 p-2 text-neutral-400 hover:text-error-500 hover:bg-error-50 rounded-lg transition-all duration-200 group"
              title="Sign out"
            >
              <ArrowRightOnRectangleIcon className="h-4 w-4 group-hover:scale-110 transition-transform" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-gradient-to-br from-neutral-50 via-white to-neutral-50">
      {/* Mobile sidebar overlay */}
      {sidebarOpen && (
        <div 
          className="fixed inset-0 z-40 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        >
          <div className="fixed inset-0 bg-neutral-900/50 backdrop-blur-sm animate-fade-in" />
          <div className="fixed inset-y-0 left-0 w-72 bg-white shadow-strong animate-slide-up">
            <Sidebar mobile />
          </div>
        </div>
      )}

      {/* Desktop sidebar */}
      <div className="hidden lg:fixed lg:inset-y-0 lg:left-0 lg:w-72 lg:block">
        <div className="flex flex-col h-full bg-white border-r border-neutral-100 shadow-medium">
          <Sidebar />
        </div>
      </div>

      {/* Main content */}
      <div className="lg:pl-72">
        {/* Mobile header */}
        <div className="lg:hidden">
          <div className="flex items-center justify-between p-4 bg-white border-b border-neutral-100 shadow-soft">
            <button
              onClick={() => setSidebarOpen(true)}
              className="p-2 text-neutral-600 hover:text-neutral-900 hover:bg-neutral-100 rounded-lg transition-colors"
            >
              <Bars3Icon className="w-6 h-6" />
            </button>
            <div className="flex items-center space-x-2">
              <SparklesIcon className="w-6 h-6 text-primary-500" />
              <span className="font-bold text-neutral-900">FinanceAI</span>
            </div>
            <div className="w-10" /> {/* Spacer for centering */}
          </div>
        </div>

        {/* Page content */}
        <main className="min-h-screen">
          <div className="p-4 lg:p-8 animate-fade-in">
            <div className="max-w-7xl mx-auto">
              {children}
            </div>
          </div>
        </main>
      </div>
    </div>
  );
};

export default Layout;