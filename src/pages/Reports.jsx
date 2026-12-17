import React, { useEffect, useState, useMemo } from 'react';
import { TrendingUp, Download, Sparkles } from 'lucide-react';
import { apiRequest } from '../api/client';
import {
  CATEGORY_COLORS,
  SPEND_TYPES,
  formatMoney,
  exportExpensesToCSV,
} from '../utils/currency';

export default function Reports() {
  const [expenses, setExpenses] = useState([]);
  const [trips, setTrips] = useState([]);
  const [selectedTripId, setSelectedTripId] = useState('all');

  useEffect(() => {
    const load = async () => {
      try {
        const [expData, tripData] = await Promise.all([
          apiRequest('/api/expenses/'),
          apiRequest('/api/trips/'),
        ]);
        setExpenses(Array.isArray(expData) ? expData : []);
        const list = Array.isArray(tripData) ? tripData : [];
        setTrips(list);
        if (list.length > 0) {
          setSelectedTripId(String(list[0].id));
        }
      } catch (err) {
        console.error(err);
      }
    };
    load();
  }, []);

  const scopedTrip = useMemo(
    () => trips.find((t) => String(t.id) === String(selectedTripId)) || null,
    [trips, selectedTripId]
  );

  const scopedExpenses = useMemo(() => {
    if (selectedTripId === 'all') return expenses;
    return expenses.filter((e) => String(e.trip) === String(selectedTripId));
  }, [expenses, selectedTripId]);

  const activeCurrency = scopedTrip?.currency || trips[0]?.currency || 'INR';
  const total = scopedExpenses.reduce((sum, e) => sum + Number(e.amount || 0), 0);

  const categoryData = useMemo(() => {
    const map = {};
    scopedExpenses.forEach((e) => {
      const cat = e.category === 'Misc' ? 'Other' : e.category || 'Other';
      map[cat] = (map[cat] || 0) + Number(e.amount || 0);
    });
    return map;
  }, [scopedExpenses]);

  const spendTypeData = useMemo(() => {
    const map = { Essential: 0, Experience: 0, Splurge: 0 };
    scopedExpenses.forEach((e) => {
      const st = e.spend_type || 'Essential';
      map[st] = (map[st] || 0) + Number(e.amount || 0);
    });
    return map;
  }, [scopedExpenses]);

  const categories = Object.keys(categoryData);
  const gradient = useMemo(() => {
    if (!total || categories.length === 0) return 'rgba(255,255,255,0.12) 0% 100%';
    let start = 0;
    return categories
      .map((cat) => {
        const val = categoryData[cat];
        const pct = (val / total) * 100;
        const color = CATEGORY_COLORS[cat] || '#94a3b8';
        const slice = `${color} ${start}% ${start + pct}%`;
        start += pct;
        return slice;
      })
      .join(',');
  }, [categories, categoryData, total]);

  return (
    <div className="space-y-8 animate-fade-in">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-4xl sm:text-5xl font-black text-white">Expense Analytics</h2>
          <p className="text-slate-300 text-sm mt-1">
            Category breakdown &amp; Experience vs. Essential value insights.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <select
            className="input-glass"
            value={selectedTripId}
            onChange={(e) => setSelectedTripId(e.target.value)}
          >
            <option value="all">All Trips</option>
            {trips.map((t) => (
              <option key={t.id} value={t.id}>
                {t.name} ({t.currency})
              </option>
            ))}
          </select>

          {scopedExpenses.length > 0 && (
            <button
              onClick={() => exportExpensesToCSV(scopedExpenses, trips)}
              className="bg-white/10 hover:bg-white/20 text-white px-4 py-2.5 rounded-xl font-bold text-xs flex items-center gap-2 border border-white/15"
            >
              <Download size={14} /> Export CSV
            </button>
          )}
        </div>
      </div>

      {/* VALUE-OF-SPEND INSIGHT CARDS */}
      <div className="bento-card space-y-4">
        <div className="flex items-center gap-2">
          <Sparkles size={18} className="text-amber-300" />
          <h3 className="text-lg font-black text-white">Value-of-Spend Breakdown</h3>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {SPEND_TYPES.map((st) => {
            const val = spendTypeData[st.id] || 0;
            const pct = total > 0 ? Math.round((val / total) * 100) : 0;
            return (
              <div key={st.id} className="p-4 rounded-2xl bg-white/5 border border-white/10 space-y-2">
                <div className="flex justify-between items-center">
                  <span className={`text-xs px-2.5 py-0.5 rounded-full border font-bold ${st.badge}`}>
                    {st.id}
                  </span>
                  <span className="text-sm font-black text-white">{pct}%</span>
                </div>
                <p className="text-xl font-black text-white">{formatMoney(val, activeCurrency)}</p>
                <div className="w-full h-1.5 bg-white/10 rounded-full overflow-hidden">
                  <div
                    className="h-full rounded-full"
                    style={{ width: `${pct}%`, backgroundColor: st.color }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* DONUT CHART */}
        <div className="bento-card flex flex-col items-center justify-center min-h-[380px] space-y-6">
          <h3 className="text-lg font-black text-white">Spending by Category</h3>

          <div
            className="w-48 h-48 rounded-full flex items-center justify-center shadow-inner"
            style={{ background: `conic-gradient(${gradient})` }}
          >
            <div className="bg-slate-900/95 w-32 h-32 rounded-full flex flex-col items-center justify-center border border-white/10">
              <p className="text-[10px] font-bold text-slate-400 uppercase">Total</p>
              <p className="text-xl font-black text-white">{formatMoney(total, activeCurrency)}</p>
            </div>
          </div>

          <div className="flex gap-4 flex-wrap justify-center">
            {categories.length === 0 ? (
              <span className="text-xs text-slate-400">No expenses in this view yet.</span>
            ) : (
              categories.map((cat) => (
                <div key={cat} className="flex items-center gap-2 text-xs font-bold text-slate-200">
                  <div
                    className="w-3 h-3 rounded-full"
                    style={{ backgroundColor: CATEGORY_COLORS[cat] || '#94a3b8' }}
                  />
                  <span>
                    {cat}: {formatMoney(categoryData[cat], activeCurrency)}
                  </span>
                </div>
              ))
            )}
          </div>
        </div>

        {/* TRIP BUDGET VS SPENT */}
        <div className="bento-card flex flex-col justify-between min-h-[380px] space-y-6">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-black text-white">Budget vs. Spent by Trip</h3>
            <TrendingUp size={18} className="text-emerald-400" />
          </div>

          <div className="space-y-4 flex-1">
            {trips.length === 0 ? (
              <p className="text-sm text-slate-400">Create a trip to compare budget utilization.</p>
            ) : (
              trips.map((trip) => {
                const spent = Number(trip.total_spent || 0);
                const pct = trip.budget > 0 ? Math.min(100, Math.round((spent / trip.budget) * 100)) : 0;
                return (
                  <div key={trip.id} className="space-y-1.5">
                    <div className="flex justify-between text-xs font-bold">
                      <span className="text-white">{trip.name}</span>
                      <span className="text-slate-300">
                        {formatMoney(spent, trip.currency)} / {formatMoney(trip.budget, trip.currency)} ({pct}%)
                      </span>
                    </div>
                    <div className="w-full h-3 bg-white/10 rounded-full overflow-hidden">
                      <div
                        className={`h-full rounded-full ${
                          spent > trip.budget ? 'bg-rose-500' : 'bg-blue-500'
                        }`}
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                );
              })
            )}
          </div>

          <div className="pt-4 border-t border-white/10 text-xs text-slate-400">
            Tip: Keep spending within your Spendable Cap to preserve your Emergency Safety Cushion.
          </div>
        </div>
      </div>
    </div>
  );
}
