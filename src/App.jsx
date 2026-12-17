import React, { useState, useEffect, useCallback } from 'react';
import Navbar from './components/Layout/Navbar';
import Landing from './pages/Landing';
import Auth from './pages/Auth';
import Dashboard from './pages/Dashboard';
import Trips from './pages/Trips';
import Expenses from './pages/Expenses';
import Reports from './pages/Reports';
import Profile from './pages/Profile';
import { apiRequest } from './api/client';

export default function App() {
  const [view, setView] = useState('landing');
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [demoLoading, setDemoLoading] = useState(false);

  const handleLogout = useCallback(() => {
    localStorage.removeItem('access');
    localStorage.removeItem('refresh');
    setIsLoggedIn(false);
    setView('landing');
  }, []);

  useEffect(() => {
    const token = localStorage.getItem('access');
    if (token) {
      setIsLoggedIn(true);
      setView('dashboard');
    }
    const onUnauthorized = () => handleLogout();
    window.addEventListener('travelwise:unauthorized', onUnauthorized);
    return () => window.removeEventListener('travelwise:unauthorized', onUnauthorized);
  }, [handleLogout]);

  const handleLoginSuccess = () => {
    setIsLoggedIn(true);
    setView('dashboard');
  };

  const handleDemoLogin = async () => {
    setDemoLoading(true);
    try {
      const data = await apiRequest('/api/auth/demo/', {
        method: 'POST',
        auth: false,
      });
      localStorage.setItem('access', data.tokens.access);
      localStorage.setItem('refresh', data.tokens.refresh);
      handleLoginSuccess();
    } catch (err) {
      console.error(err);
      setView('auth');
    } finally {
      setDemoLoading(false);
    }
  };

  return (
    <div className="relative min-h-screen w-full text-slate-100">
      {isLoggedIn && view !== 'landing' && view !== 'auth' && (
        <Navbar active={view} setActive={setView} />
      )}

      <main className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {view === 'landing' && (
          <Landing
            onStart={() => setView('auth')}
            onDemo={handleDemoLogin}
            demoLoading={demoLoading}
          />
        )}

        {view === 'auth' && (
          <Auth onLogin={handleLoginSuccess} onBack={() => setView('landing')} />
        )}

        {isLoggedIn && view !== 'landing' && view !== 'auth' && (
          <div className="pt-28 pb-16 animate-fade-in">
            {view === 'dashboard' && <Dashboard setView={setView} />}
            {view === 'trips' && <Trips />}
            {view === 'expenses' && <Expenses />}
            {view === 'reports' && <Reports />}
            {view === 'profile' && <Profile onLogout={handleLogout} />}
          </div>
        )}
      </main>
    </div>
  );
}
