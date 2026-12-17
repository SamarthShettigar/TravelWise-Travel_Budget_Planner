import React, { useState } from 'react';
import { ArrowLeft, Sparkles } from 'lucide-react';
import { apiRequest } from '../api/client';

export default function Auth({ onLogin, onBack }) {
  const [isLogin, setIsLogin] = useState(true);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    const formData = new FormData(e.target);
    const payload = {
      first_name: formData.get('name'),
      email: formData.get('email'),
      password: formData.get('password'),
      confirm_password: formData.get('confirmPassword'),
    };

    try {
      const endpoint = isLogin ? '/api/auth/login/' : '/api/auth/register/';
      const data = await apiRequest(endpoint, {
        method: 'POST',
        auth: false,
        body: isLogin
          ? { email: payload.email, password: payload.password }
          : payload,
      });

      localStorage.setItem('access', data.tokens.access);
      localStorage.setItem('refresh', data.tokens.refresh);
      onLogin();
    } catch (err) {
      setError(err.message || 'Authentication failed');
    } finally {
      setLoading(false);
    }
  };

  const handleDemo = async () => {
    setError('');
    setLoading(true);
    try {
      const data = await apiRequest('/api/auth/demo/', {
        method: 'POST',
        auth: false,
      });
      localStorage.setItem('access', data.tokens.access);
      localStorage.setItem('refresh', data.tokens.refresh);
      onLogin();
    } catch (err) {
      setError(err.message || 'Could not start demo session');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4">
      <div className="bento-card w-full max-w-md animate-fade-in">
        {onBack && (
          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-400 hover:text-white mb-6 transition-colors"
          >
            <ArrowLeft size={14} /> Back to Home
          </button>
        )}

        <h2 className="text-3xl sm:text-4xl font-black mb-2 text-white">
          {isLogin ? 'Welcome Back' : 'Create Account'}
        </h2>

        <p className="text-slate-300 mb-6 text-sm">
          {isLogin
            ? 'Login to manage your trips, daily pace, and splits'
            : 'Start planning smarter travel budgets'}
        </p>

        {error && (
          <div className="mb-4 p-3 rounded-xl bg-rose-500/20 border border-rose-400/30 text-rose-200 text-sm font-medium">
            {error}
          </div>
        )}

        <form className="space-y-4" onSubmit={handleSubmit}>
          {!isLogin && (
            <input
              name="name"
              type="text"
              placeholder="Full Name"
              className="input-glass w-full"
              required
            />
          )}

          <input
            name="email"
            type="email"
            placeholder="Email Address"
            className="input-glass w-full"
            required
          />

          <input
            name="password"
            type="password"
            placeholder={isLogin ? 'Password' : 'Password (6+ chars, letter, number & symbol)'}
            className="input-glass w-full"
            required
          />

          {!isLogin && (
            <input
              name="confirmPassword"
              type="password"
              placeholder="Confirm Password"
              className="input-glass w-full"
              required
            />
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-blue-600 hover:bg-blue-500 text-white py-3.5 rounded-xl font-black shadow-xl shadow-blue-600/25 transition-all active:scale-95 disabled:opacity-60"
          >
            {loading ? 'Please wait...' : isLogin ? 'LOGIN' : 'CREATE ACCOUNT'}
          </button>
        </form>

        <div className="mt-4">
          <button
            type="button"
            onClick={handleDemo}
            disabled={loading}
            className="w-full bg-white/10 hover:bg-white/15 border border-white/15 text-white py-3 rounded-xl font-bold text-sm flex items-center justify-center gap-2 transition-all"
          >
            <Sparkles size={16} className="text-amber-300" />
            Instant Demo Traveler (No Sign-Up)
          </button>
        </div>

        <div className="mt-6 pt-5 border-t border-white/10 text-center">
          <button
            type="button"
            onClick={() => {
              setIsLogin(!isLogin);
              setError('');
            }}
            className="text-sm font-bold text-blue-400 hover:text-blue-300 transition-colors"
          >
            {isLogin
              ? "Don't have an account? Register here"
              : 'Already have an account? Login here'}
          </button>
        </div>
      </div>
    </div>
  );
}
