import React, { useState, useEffect } from 'react';
import { Wallet, Zap, MapPin, Calendar, Users, ShieldCheck, ArrowRight } from 'lucide-react';
import { apiRequest } from '../api/client';
import { formatMoney, getPaceBadgeStyle } from '../utils/currency';

export default function Dashboard({ setView }) {
  const [trips, setTrips] = useState([]);
  const [expenses, setExpenses] = useState([]);
  const [userName, setUserName] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    const loadData = async () => {
      try {
        const [tripsData, expensesData, profileData] = await Promise.all([
          apiRequest('/api/trips/'),
          apiRequest('/api/expenses/'),
          apiRequest('/api/auth/profile/').catch(() => ({ name: '' })),
        ]);
        if (!active) return;
        setTrips(Array.isArray(tripsData) ? tripsData : []);
        setExpenses(Array.isArray(expensesData) ? expensesData : []);
        setUserName(profileData?.name || '');
      } catch (err) {
        console.error(err);
      } finally {
        if (active) setLoading(false);
      }
    };
    loadData();
    return () => {
      active = false;
    };
  }, []);

  const primaryCurrency = trips[0]?.currency || 'INR';
  const sameCurrencyTrips = trips.filter((t) => t.currency === primaryCurrency);
  const hasMixedCurrencies = new Set(trips.map((t) => t.currency)).size > 1;

  const totalBudget = sameCurrencyTrips.reduce((sum, t) => sum + Number(t.budget || 0), 0);
  const totalSpent = sameCurrencyTrips.reduce((sum, t) => sum + Number(t.total_spent || 0), 0);
  const totalBuffer = sameCurrencyTrips.reduce((sum, t) => sum + Number(t.buffer_amount || 0), 0);
  const safeRemaining = totalBudget - totalBuffer - totalSpent;

  return (
    <div className="space-y-8 animate-fade-in">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h2 className="text-4xl sm:text-5xl font-black tracking-tight text-white">Overview</h2>
          <p className="text-slate-300 font-medium mt-1">
            {userName ? `Welcome back, ${userName}` : 'Welcome back, Traveler'}
            {hasMixedCurrencies && (
              <span className="ml-2 text-xs text-blue-300 font-semibold">
                (Totals shown for {primaryCurrency} trips)
              </span>
            )}
          </p>
        </div>

        <div className="flex gap-3">
          <button
            onClick={() => setView('trips')}
            className="bg-blue-600 hover:bg-blue-500 text-white px-5 py-2.5 rounded-2xl font-bold text-sm flex items-center gap-2 transition-all shadow-lg shadow-blue-600/25"
          >
            <Zap size={16} /> Plan Trip
          </button>
          <button
            onClick={() => setView('expenses')}
            className="bg-white/10 hover:bg-white/15 border border-white/15 text-white px-5 py-2.5 rounded-2xl font-bold text-sm transition-all"
          >
            + Log Expense
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bento-card bg-gradient-to-br from-blue-600/80 to-indigo-700/80 border-blue-400/30">
          <div className="flex items-center justify-between mb-3">
            <p className="text-xs font-black uppercase tracking-widest text-blue-100">Total Budget</p>
            <Wallet className="text-blue-200" size={22} />
          </div>
          <h3 className="text-3xl sm:text-4xl font-black text-white">
            {formatMoney(totalBudget, primaryCurrency)}
          </h3>
          <p className="text-xs text-blue-100/80 mt-2">
            Across {sameCurrencyTrips.length} {primaryCurrency} trip{sameCurrencyTrips.length === 1 ? '' : 's'}
          </p>
        </div>

        <div className="bento-card">
          <p className="text-slate-400 text-xs font-black uppercase tracking-widest mb-3">Total Spent</p>
          <h3 className="text-3xl sm:text-4xl font-black text-white">
            {formatMoney(totalSpent, primaryCurrency)}
          </h3>
          <p className="text-xs text-slate-400 mt-2">
            {expenses.length} total expense{expenses.length === 1 ? '' : 's'} logged
          </p>
        </div>

        <div className="bento-card">
          <div className="flex items-center justify-between mb-3">
            <p className="text-slate-400 text-xs font-black uppercase tracking-widest">Spendable Left</p>
            <ShieldCheck className="text-emerald-400" size={20} />
          </div>
          <h3 className={`text-3xl sm:text-4xl font-black ${safeRemaining >= 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
            {formatMoney(safeRemaining, primaryCurrency)}
          </h3>
          <p className="text-xs text-slate-400 mt-2">
            After {formatMoney(totalBuffer, primaryCurrency)} emergency cushion
          </p>
        </div>
      </div>

      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-2xl font-black text-white">Your Trips &amp; Pacing</h3>
          <button
            onClick={() => setView('trips')}
            className="text-xs font-bold text-blue-400 hover:text-blue-300 flex items-center gap-1"
          >
            Manage all <ArrowRight size={14} />
          </button>
        </div>

        {loading ? (
          <div className="bento-card text-slate-300 text-sm">Loading trips...</div>
        ) : trips.length === 0 ? (
          <div className="bento-card text-center py-12 space-y-4">
            <p className="text-slate-300 text-base font-medium">No trips planned yet.</p>
            <button
              onClick={() => setView('trips')}
              className="bg-blue-600 hover:bg-blue-500 text-white px-6 py-3 rounded-xl font-bold text-sm"
            >
              Create Your First Trip
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {trips.map((trip) => {
              const spent = Number(trip.total_spent || 0);
              const pct = trip.budget > 0 ? Math.min(100, Math.round((spent / trip.budget) * 100)) : 0;

              return (
                <div
                  key={trip.id}
                  onClick={() => setView('trips')}
                  className="bento-card cursor-pointer space-y-4 hover:-translate-y-0.5"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2 text-blue-400">
                      <MapPin size={18} />
                      <span className="font-black text-lg text-white">{trip.name}</span>
                    </div>
                    <span className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold border ${getPaceBadgeStyle(trip.pace_status)}`}>
                      {trip.pace_status || 'On Track'}
                    </span>
                  </div>

                  <div className="w-full h-2 bg-white/10 rounded-full overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all ${
                        spent > trip.budget
                          ? 'bg-rose-500'
                          : spent > trip.spendable_budget
                          ? 'bg-amber-400'
                          : 'bg-emerald-400'
                      }`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-3 text-xs">
                    <div>
                      <p className="text-slate-400 uppercase font-bold">Spent / Budget</p>
                      <p className="text-sm font-black text-white mt-0.5">
                        {formatMoney(spent, trip.currency)} / {formatMoney(trip.budget, trip.currency)}
                      </p>
                    </div>

                    <div className="text-right">
                      <p className="text-slate-400 uppercase font-bold">Daily Safe Spend</p>
                      <p className="text-sm font-black text-emerald-400 mt-0.5">
                        {trip.daily_budget ? `${formatMoney(trip.daily_budget, trip.currency)}/day` : 'Flexible'}
                      </p>
                    </div>
                  </div>

                  <div className="pt-3 border-t border-white/10 flex items-center justify-between text-xs text-slate-300">
                    <span className="flex items-center gap-1.5">
                      <Calendar size={13} className="text-slate-400" />
                      {trip.start_date && trip.end_date
                        ? `${new Date(trip.start_date).toLocaleDateString()} → ${new Date(trip.end_date).toLocaleDateString()}`
                        : 'Dates TBD'}
                    </span>
                    <span className="flex items-center gap-1 text-blue-300 font-bold">
                      <Users size={13} /> {trip.travelers || 1}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
