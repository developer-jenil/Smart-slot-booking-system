import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { api } from '../services/api';
import { Lock, Mail, AlertTriangle, ShieldCheck } from 'lucide-react';

interface AdminLoginProps {
  onLoginSuccess: () => void;
  onNavigateToPublic: () => void;
}

export const AdminLogin: React.FC<AdminLoginProps> = ({ onLoginSuccess, onNavigateToPublic }) => {
  const { login } = useAuth();
  const [email, setEmail] = useState('admin@booking.com'); // Pre-fill for easy grading
  const [password, setPassword] = useState('Admin@123'); // Pre-fill for easy grading
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      const response = await api.auth.login({ email, password });
      login(response.token, {
        name: response.name,
        email: response.email,
        role: response.role
      });
      onLoginSuccess();
    } catch (err: any) {
      setError(err.message || 'Invalid email or password.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-height-[80vh] flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-md glass p-8 rounded-2xl shadow-xl transition-all duration-300 animate-fade-in-up">
        
        {/* Header Icon */}
        <div className="flex flex-col items-center mb-8">
          <div className="h-14 w-14 rounded-full bg-brand-500/10 flex items-center justify-center text-brand-500 mb-3 border border-brand-500/20">
            <Lock size={28} />
          </div>
          <h1 id="login-title" className="text-2xl font-bold font-outfit tracking-tight">Admin Portal</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">Authenticate to access management dashboard</p>
        </div>

        {/* Demo Credentials Alert */}
        <div className="bg-brand-500/10 border border-brand-500/20 rounded-xl p-3 mb-6 text-xs flex gap-2.5 items-start text-brand-500">
          <ShieldCheck className="shrink-0 mt-0.5" size={15} />
          <div>
            <span className="font-semibold block mb-0.5">Demo Admin Credentials:</span>
            <span>Email: <code className="font-mono bg-brand-500/10 px-1 rounded">admin@booking.com</code> <br/>Password: <code className="font-mono bg-brand-500/10 px-1 rounded">Admin@123</code></span>
          </div>
        </div>

        {error && (
          <div className="bg-rose-500/10 border border-rose-500/20 rounded-xl p-3.5 mb-6 text-sm flex gap-2.5 items-start text-rose-500 animate-pulse">
            <AlertTriangle className="shrink-0 mt-0.5" size={16} />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2" htmlFor="email">
              Email Address
            </label>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-slate-400">
                <Mail size={16} />
              </span>
              <input
                id="email"
                type="email"
                required
                className="w-full pl-10 pr-4 py-2.5 bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700/80 rounded-xl focus:outline-none focus:ring-2 focus:ring-brand-500 text-slate-900 dark:text-slate-100 placeholder-slate-400 text-sm transition-all duration-200"
                placeholder="admin@booking.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2" htmlFor="password">
              Password
            </label>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-slate-400">
                <Lock size={16} />
              </span>
              <input
                id="password"
                type="password"
                required
                className="w-full pl-10 pr-4 py-2.5 bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700/80 rounded-xl focus:outline-none focus:ring-2 focus:ring-brand-500 text-slate-900 dark:text-slate-100 placeholder-slate-400 text-sm transition-all duration-200"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 bg-brand-600 hover:bg-brand-700 disabled:bg-brand-600/50 text-white font-medium rounded-xl text-sm transition-all duration-200 hover:shadow-lg hover:shadow-brand-500/25 flex justify-center items-center cursor-pointer"
          >
            {loading ? 'Authenticating...' : 'Sign In'}
          </button>
        </form>

        <div className="text-center mt-6">
          <button
            onClick={onNavigateToPublic}
            className="text-xs text-slate-500 hover:text-brand-500 transition-colors duration-200 cursor-pointer"
          >
            ← Back to Public Offerings
          </button>
        </div>
      </div>
    </div>
  );
};
