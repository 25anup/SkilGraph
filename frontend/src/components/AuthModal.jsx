import React, { useState } from 'react';
import { api, setAuthToken, setStoredUser } from '../services/api';
import { X, User, Building2, Lock, Mail, ArrowRight, Sparkles, CheckCircle2, AlertCircle } from 'lucide-react';

export default function AuthModal({ isOpen, onClose, onAuthSuccess, initialRole = 'candidate' }) {
  const [role, setRole] = useState(initialRole); // 'candidate' | 'hr'
  const [mode, setMode] = useState('login'); // 'login' | 'signup'

  // Form State
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [companyName, setCompanyName] = useState('');

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  if (!isOpen) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);

    if (mode === 'signup') {
      if (!name.trim()) {
        setError('Please enter your full name.');
        return;
      }
      if (password.length < 6) {
        setError('Password must be at least 6 characters.');
        return;
      }
      if (password !== confirmPassword) {
        setError('Passwords do not match.');
        return;
      }
      if (role === 'hr' && !companyName.trim()) {
        setError('Please enter your company name.');
        return;
      }
    }

    setLoading(true);
    try {
      let res;
      if (role === 'candidate') {
        if (mode === 'signup') {
          res = await api.signupCandidate({ name, email, password });
        } else {
          res = await api.loginCandidate({ email, password });
        }
      } else {
        if (mode === 'signup') {
          res = await api.signupHr({ name, email, password, companyName });
        } else {
          res = await api.loginHr({ email, password });
        }
      }

      setAuthToken(res.token);
      setStoredUser(res.user);
      onAuthSuccess(res.user);
      onClose();
    } catch (err) {
      setError(err.message || 'Authentication failed. Please check your credentials.');
    } finally {
      setLoading(false);
    }
  };

  const handleQuickDemoCandidate = async () => {
    setRole('candidate');
    setMode('login');
    setEmail('anup@example.com');
    setPassword('password123');
    setLoading(true);
    setError(null);
    try {
      const res = await api.loginCandidate({ email: 'anup@example.com', password: 'password123' });
      setAuthToken(res.token);
      setStoredUser(res.user);
      onAuthSuccess(res.user);
      onClose();
    } catch (err) {
      setError(err.message || 'Failed to login with demo candidate account.');
    } finally {
      setLoading(false);
    }
  };

  const handleQuickDemoHr = async () => {
    setRole('hr');
    setMode('login');
    setEmail('hr@technova.io');
    setPassword('password123');
    setLoading(true);
    setError(null);
    try {
      const res = await api.loginHr({ email: 'hr@technova.io', password: 'password123' });
      setAuthToken(res.token);
      setStoredUser(res.user);
      onAuthSuccess(res.user);
      onClose();
    } catch (err) {
      setError(err.message || 'Failed to login with demo HR account.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm animate-fade-in">
      <div className="relative w-full max-w-md bg-dark-900 border border-dark-800/80 rounded-2xl shadow-2xl overflow-hidden p-6 sm:p-8 space-y-6">
        
        {/* Close button */}
        <button 
          onClick={onClose}
          className="absolute top-5 right-5 text-dark-400 hover:text-white p-1 rounded-lg hover:bg-dark-800 transition-colors"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Role Selector Tabs */}
        <div className="grid grid-cols-2 p-1 bg-dark-950/80 border border-dark-800/80 rounded-xl text-xs font-bold">
          <button
            type="button"
            onClick={() => { setRole('candidate'); setError(null); }}
            className={`flex items-center justify-center space-x-2 py-2.5 rounded-lg transition-all ${
              role === 'candidate'
                ? 'bg-brand-500 text-white shadow-md shadow-brand-500/20'
                : 'text-dark-400 hover:text-white'
            }`}
          >
            <User className="w-3.5 h-3.5" />
            <span>Candidate Portal</span>
          </button>

          <button
            type="button"
            onClick={() => { setRole('hr'); setError(null); }}
            className={`flex items-center justify-center space-x-2 py-2.5 rounded-lg transition-all ${
              role === 'hr'
                ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/20'
                : 'text-dark-400 hover:text-white'
            }`}
          >
            <Building2 className="w-3.5 h-3.5" />
            <span>HR / Recruiter</span>
          </button>
        </div>

        {/* Title */}
        <div className="space-y-1 text-center">
          <h2 className="text-xl font-black text-white">
            {mode === 'login' 
              ? (role === 'candidate' ? 'Candidate Sign In' : 'Recruiter Portal Login')
              : (role === 'candidate' ? 'Create Candidate Profile' : 'Register Hiring Account')}
          </h2>
          <p className="text-xs text-dark-400">
            {role === 'candidate'
              ? 'Connect your professional skills graph with matching tech jobs'
              : 'Post role requirements and discover graph-matched talent'}
          </p>
        </div>

        {/* Error Notification */}
        {error && (
          <div className="flex items-center space-x-2 p-3 bg-rose-500/10 border border-rose-500/30 rounded-xl text-xs text-rose-300">
            <AlertCircle className="w-4 h-4 flex-shrink-0 text-rose-400" />
            <span>{error}</span>
          </div>
        )}

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-4 text-xs font-medium">
          {mode === 'signup' && (
            <div>
              <label className="block text-dark-300 font-semibold mb-1.5">Full Name</label>
              <div className="relative">
                <User className="w-4 h-4 absolute left-3 top-3 text-dark-500" />
                <input 
                  type="text"
                  required
                  placeholder={role === 'candidate' ? 'e.g. Anup Tiwari' : 'e.g. Sarah Jenkins'}
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full bg-dark-950 border border-dark-700/80 focus:border-brand-500 text-white rounded-xl pl-9 pr-3 py-2.5 outline-none transition-colors"
                />
              </div>
            </div>
          )}

          {mode === 'signup' && role === 'hr' && (
            <div>
              <label className="block text-dark-300 font-semibold mb-1.5">Company Name</label>
              <div className="relative">
                <Building2 className="w-4 h-4 absolute left-3 top-3 text-dark-500" />
                <input 
                  type="text"
                  required
                  placeholder="e.g. TechNova"
                  value={companyName}
                  onChange={(e) => setCompanyName(e.target.value)}
                  className="w-full bg-dark-950 border border-dark-700/80 focus:border-brand-500 text-white rounded-xl pl-9 pr-3 py-2.5 outline-none transition-colors"
                />
              </div>
            </div>
          )}

          <div>
            <label className="block text-dark-300 font-semibold mb-1.5">Email Address</label>
            <div className="relative">
              <Mail className="w-4 h-4 absolute left-3 top-3 text-dark-500" />
              <input 
                type="email"
                required
                placeholder={role === 'candidate' ? 'candidate@example.com' : 'recruiter@company.com'}
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full bg-dark-950 border border-dark-700/80 focus:border-brand-500 text-white rounded-xl pl-9 pr-3 py-2.5 outline-none transition-colors"
              />
            </div>
          </div>

          <div>
            <label className="block text-dark-300 font-semibold mb-1.5">Password</label>
            <div className="relative">
              <Lock className="w-4 h-4 absolute left-3 top-3 text-dark-500" />
              <input 
                type="password"
                required
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full bg-dark-950 border border-dark-700/80 focus:border-brand-500 text-white rounded-xl pl-9 pr-3 py-2.5 outline-none transition-colors"
              />
            </div>
          </div>

          {mode === 'signup' && (
            <div>
              <label className="block text-dark-300 font-semibold mb-1.5">Confirm Password</label>
              <div className="relative">
                <Lock className="w-4 h-4 absolute left-3 top-3 text-dark-500" />
                <input 
                  type="password"
                  required
                  placeholder="••••••••"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  className="w-full bg-dark-950 border border-dark-700/80 focus:border-brand-500 text-white rounded-xl pl-9 pr-3 py-2.5 outline-none transition-colors"
                />
              </div>
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className={`w-full py-3 rounded-xl font-bold text-white transition-all flex items-center justify-center space-x-2 shadow-lg ${
              role === 'candidate'
                ? 'bg-brand-500 hover:bg-brand-600 shadow-brand-500/25'
                : 'bg-indigo-600 hover:bg-indigo-700 shadow-indigo-600/25'
            } disabled:opacity-50`}
          >
            {loading ? (
              <span className="inline-block animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent"></span>
            ) : (
              <>
                <span>{mode === 'login' ? 'Sign In' : 'Create Account'}</span>
                <ArrowRight className="w-4 h-4" />
              </>
            )}
          </button>
        </form>

        {/* Toggle Mode */}
        <div className="text-center text-xs text-dark-400">
          {mode === 'login' ? (
            <p>
              Don't have an account?{' '}
              <button
                type="button"
                onClick={() => { setMode('signup'); setError(null); }}
                className="text-brand-400 hover:underline font-bold"
              >
                Sign up now
              </button>
            </p>
          ) : (
            <p>
              Already have an account?{' '}
              <button
                type="button"
                onClick={() => { setMode('login'); setError(null); }}
                className="text-brand-400 hover:underline font-bold"
              >
                Sign in
              </button>
            </p>
          )}
        </div>

        {/* Quick Demo Logins Footer */}
        <div className="pt-4 border-t border-dark-800/50 space-y-2">
          <div className="flex items-center justify-center space-x-1 text-[11px] text-dark-500 font-semibold uppercase tracking-wider">
            <Sparkles className="w-3 h-3 text-amber-400" />
            <span>Instant Demo Access</span>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={handleQuickDemoCandidate}
              className="px-2.5 py-2 bg-dark-950/60 hover:bg-brand-500/10 border border-dark-800 hover:border-brand-500/30 rounded-xl text-[11px] font-semibold text-dark-300 hover:text-brand-300 transition-colors text-center truncate"
              title="Login as Anup Tiwari (Demo Candidate)"
            >
              Demo Candidate (Anup)
            </button>
            <button
              type="button"
              onClick={handleQuickDemoHr}
              className="px-2.5 py-2 bg-dark-950/60 hover:bg-indigo-500/10 border border-dark-800 hover:border-indigo-500/30 rounded-xl text-[11px] font-semibold text-dark-300 hover:text-indigo-300 transition-colors text-center truncate"
              title="Login as TechNova Recruiter (Demo HR)"
            >
              Demo HR (TechNova)
            </button>
          </div>
        </div>

      </div>
    </div>
  );
}
