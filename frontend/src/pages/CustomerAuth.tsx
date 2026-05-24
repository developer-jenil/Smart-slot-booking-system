import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { api } from '../services/api';
import { LogIn, UserPlus, Eye, EyeOff, ShieldCheck, Mail, Lock, User, AlertCircle, RefreshCw } from 'lucide-react';

interface CustomerAuthProps {
  onSuccess: () => void;
  onNavigateToAdmin: () => void;
}

export const CustomerAuth: React.FC<CustomerAuthProps> = ({ onSuccess, onNavigateToAdmin }) => {
  const { login } = useAuth();
  const [activeTab, setActiveTab] = useState<'login' | 'signup'>('login');
  
  // Form fields
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  
  // UI states
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    // Basic Validation
    if (!email || !password) {
      setError('Please fill in all required fields.');
      return;
    }

    if (activeTab === 'signup') {
      if (!name) {
        setError('Please enter your full name.');
        return;
      }
      if (password.length < 6) {
        setError('Password must be at least 6 characters long.');
        return;
      }
      if (password !== confirmPassword) {
        setError('Passwords do not match.');
        return;
      }
    }

    setLoading(true);
    try {
      if (activeTab === 'login') {
        const response = await api.auth.login({ email, password });
        if (response.role === 'Admin') {
          setError('Admin accounts must sign in through the Admin Portal.');
          setLoading(false);
          return;
        }
        login(response.token, {
          name: response.name,
          email: response.email,
          role: 'Customer'
        });
        onSuccess();
      } else {
        const response = await api.auth.register({ name, email, password });
        login(response.token, {
          name: response.name,
          email: response.email,
          role: 'Customer'
        });
        onSuccess();
      }
    } catch (err: any) {
      setError(err.message || 'Authentication failed. Please check credentials.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-md mx-auto my-8 animate-fade-in-up">
      <div className="glass p-8 rounded-2xl shadow-xl border border-slate-200/50 dark:border-slate-800/50 space-y-6">
        
        {/* Header Branding */}
        <div className="text-center space-y-2">
          <div className="mx-auto w-12 h-12 rounded-2xl bg-brand-500/10 flex items-center justify-center text-brand-500">
            {activeTab === 'login' ? <LogIn size={24} /> : <UserPlus size={24} />}
          </div>
          <h2 className="text-2xl font-black font-outfit text-slate-900 dark:text-slate-100">
            {activeTab === 'login' ? 'Welcome Back' : 'Create Account'}
          </h2>
          <p className="text-slate-500 text-xs">
            {activeTab === 'login' 
              ? 'Sign in to access your slot reservations and track bookings' 
              : 'Sign up to reserve exclusive discount offers and track details'}
          </p>
        </div>

        {/* Tab Switcher */}
        <div className="flex bg-slate-100 dark:bg-slate-900 p-1 rounded-xl">
          <button
            onClick={() => { setActiveTab('login'); setError(null); }}
            className={`flex-1 py-2 text-xs font-bold rounded-lg transition-all ${
              activeTab === 'login'
                ? 'bg-white dark:bg-slate-800 text-brand-600 shadow-sm'
                : 'text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
            }`}
          >
            Sign In
          </button>
          <button
            onClick={() => { setActiveTab('signup'); setError(null); }}
            className={`flex-1 py-2 text-xs font-bold rounded-lg transition-all ${
              activeTab === 'signup'
                ? 'bg-white dark:bg-slate-800 text-brand-600 shadow-sm'
                : 'text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
            }`}
          >
            Sign Up
          </button>
        </div>

        {/* Alert Messages */}
        {error && (
          <div className="bg-rose-500/10 border border-rose-500/25 rounded-xl p-3 flex gap-2.5 text-rose-500 text-xs">
            <AlertCircle size={15} className="shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-4">
          {activeTab === 'signup' && (
            <div className="space-y-1">
              <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider">Full Name</label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-slate-400">
                  <User size={15} />
                </span>
                <input
                  type="text"
                  required
                  placeholder="John Doe"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full pl-10 pr-4 py-2.5 text-sm bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl focus:outline-none focus:ring-2 focus:ring-brand-500/25 text-slate-900 dark:text-slate-100 placeholder-slate-400 transition-all"
                />
              </div>
            </div>
          )}

          <div className="space-y-1">
            <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider">Email Address</label>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-slate-400">
                <Mail size={15} />
              </span>
              <input
                type="email"
                required
                placeholder="john@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full pl-10 pr-4 py-2.5 text-sm bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl focus:outline-none focus:ring-2 focus:ring-brand-500/25 text-slate-900 dark:text-slate-100 placeholder-slate-400 transition-all"
              />
            </div>
          </div>

          <div className="space-y-1">
            <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider">Password</label>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-slate-400">
                <Lock size={15} />
              </span>
              <input
                type={showPassword ? 'text' : 'password'}
                required
                placeholder="••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full pl-10 pr-10 py-2.5 text-sm bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl focus:outline-none focus:ring-2 focus:ring-brand-500/25 text-slate-900 dark:text-slate-100 placeholder-slate-400 transition-all"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute inset-y-0 right-0 pr-3.5 flex items-center text-slate-400 hover:text-slate-200"
              >
                {showPassword ? <EyeOff size={15} /> : <Eye size={15} />}
              </button>
            </div>
          </div>

          {activeTab === 'signup' && (
            <div className="space-y-1">
              <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider">Confirm Password</label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-slate-400">
                  <Lock size={15} />
                </span>
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  placeholder="••••••"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  className="w-full pl-10 pr-4 py-2.5 text-sm bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl focus:outline-none focus:ring-2 focus:ring-brand-500/25 text-slate-900 dark:text-slate-100 placeholder-slate-400 transition-all"
                />
              </div>
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 bg-brand-600 hover:bg-brand-700 disabled:bg-brand-600/50 text-white font-semibold text-sm rounded-xl hover:shadow-lg shadow-brand-500/20 active:scale-[0.98] transition-all duration-200 flex items-center justify-center gap-1.5 cursor-pointer mt-6"
          >
            {loading ? (
              <RefreshCw className="animate-spin" size={16} />
            ) : (
              <>
                {activeTab === 'login' ? <LogIn size={16} /> : <UserPlus size={16} />}
                <span>{activeTab === 'login' ? 'Sign In' : 'Sign Up'}</span>
              </>
            )}
          </button>
        </form>

        {/* Separator / Admin Route */}
        <div className="border-t border-slate-200 dark:border-slate-800/80 pt-4 text-center">
          <button
            onClick={onNavigateToAdmin}
            className="text-xs text-slate-400 hover:text-brand-500 transition-colors duration-200 flex items-center justify-center gap-1 mx-auto cursor-pointer"
          >
            <ShieldCheck size={14} />
            <span>Are you a Business Admin? Login here</span>
          </button>
        </div>

      </div>
    </div>
  );
};
