import React, { useState, useEffect, useMemo } from 'react';
import {
  Plus,
  Calendar,
  Globe,
  Pencil,
  Trash2,
  Users,
  ShieldCheck,
  Download,
} from 'lucide-react';
import Modal from '../components/UI/Modal';
import { apiRequest } from '../api/client';
import {
  CURRENCIES,
  TRIP_STYLES,
  CATEGORIES,
  SPEND_TYPES,
  formatMoney,
  getCurrencySymbol,
  getPaceBadgeStyle,
  exportExpensesToCSV,
} from '../utils/currency';

const emptyTripForm = {
  dest: '',
  start_date: '',
  end_date: '',
  budget: '',
  currency: 'INR',
  travelers: 1,
  trip_style: 'Balanced',
  emergency_buffer_pct: 10,
};

export default function Trips() {
  const [trips, setTrips] = useState([]);
  const [expenses, setExpenses] = useState([]);
  const [selectedTripId, setSelectedTripId] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editId, setEditId] = useState(null);
  const [errorMsg, setErrorMsg] = useState('');
  const [form, setForm] = useState(emptyTripForm);

  const [expenseForm, setExpenseForm] = useState({
    title: '',
    category: 'Food',
    amount: '',
    spend_type: 'Essential',
    paid_by: '',
    date: new Date().toISOString().slice(0, 10),
  });

  const fetchData = async () => {
    try {
      const [tripsData, expData] = await Promise.all([
        apiRequest('/api/trips/'),
        apiRequest('/api/expenses/'),
      ]);
      const tripList = Array.isArray(tripsData) ? tripsData : [];
      setTrips(tripList);
      setExpenses(Array.isArray(expData) ? expData : []);
      if (tripList.length > 0 && !selectedTripId) {
        setSelectedTripId(tripList[0].id);
      }
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    let active = true;
    const init = async () => {
      try {
        const [tripsData, expData] = await Promise.all([
          apiRequest('/api/trips/'),
          apiRequest('/api/expenses/'),
        ]);
        if (!active) return;
        const tripList = Array.isArray(tripsData) ? tripsData : [];
        setTrips(tripList);
        setExpenses(Array.isArray(expData) ? expData : []);
        if (tripList.length > 0) {
          setSelectedTripId((prev) => prev || tripList[0].id);
        }
      } catch (err) {
        console.error(err);
      }
    };
    init();
    return () => {
      active = false;
    };
  }, []);

  const selectedTrip = useMemo(
    () => trips.find((t) => t.id === selectedTripId) || null,
    [trips, selectedTripId]
  );

  const selectedTripExpenses = useMemo(
    () => expenses.filter((e) => e.trip === selectedTripId),
    [expenses, selectedTripId]
  );

  const conflictTrip = useMemo(() => {
    if (!form.start_date || !form.end_date) return null;
    const newStart = new Date(form.start_date);
    const newEnd = new Date(form.end_date);
    for (const trip of trips) {
      if (editId && trip.id === editId) continue;
      if (!trip.start_date || !trip.end_date) continue;
      const existingStart = new Date(trip.start_date);
      const existingEnd = new Date(trip.end_date);
      if (newStart <= existingEnd && newEnd >= existingStart) {
        return trip;
      }
    }
    return null;
  }, [form.start_date, form.end_date, trips, editId]);

  const handleSaveTrip = async (e) => {
    e.preventDefault();
    setErrorMsg('');

    if (form.start_date && form.end_date && form.end_date < form.start_date) {
      setErrorMsg('End date cannot be before start date.');
      return;
    }
    if (conflictTrip) {
      setErrorMsg(`Trip overlaps with ${conflictTrip.name}.`);
      return;
    }

    try {
      const payload = {
        name: form.dest,
        start_date: form.start_date || null,
        end_date: form.end_date || null,
        budget: parseFloat(form.budget),
        currency: form.currency,
        travelers: parseInt(form.travelers, 10) || 1,
        trip_style: form.trip_style,
        emergency_buffer_pct: parseInt(form.emergency_buffer_pct, 10) || 0,
      };

      const saved = await apiRequest(editId ? `/api/trips/${editId}/` : '/api/trips/', {
        method: editId ? 'PUT' : 'POST',
        body: payload,
      });

      setIsModalOpen(false);
      setForm(emptyTripForm);
      setEditId(null);
      if (saved?.id) setSelectedTripId(saved.id);
      await fetchData();
    } catch (err) {
      setErrorMsg(err.message);
    }
  };

  const handleDeleteTrip = async (id) => {
    if (!window.confirm('Delete this trip and all its expenses?')) return;
    try {
      await apiRequest(`/api/trips/${id}/`, { method: 'DELETE' });
      if (selectedTripId === id) setSelectedTripId(null);
      await fetchData();
    } catch (err) {
      alert(err.message);
    }
  };

  const handleEditTrip = (trip) => {
    setForm({
      dest: trip.name,
      start_date: trip.start_date || '',
      end_date: trip.end_date || '',
      budget: trip.budget,
      currency: trip.currency || 'INR',
      travelers: trip.travelers || 1,
      trip_style: trip.trip_style || 'Balanced',
      emergency_buffer_pct: trip.emergency_buffer_pct ?? 10,
    });
    setEditId(trip.id);
    setErrorMsg('');
    setIsModalOpen(true);
  };

  const handleAddExpense = async (e) => {
    e.preventDefault();
    if (!selectedTrip) return;

    try {
      await apiRequest('/api/expenses/', {
        method: 'POST',
        body: {
          trip: selectedTrip.id,
          title: expenseForm.title,
          category: expenseForm.category,
          amount: parseFloat(expenseForm.amount),
          spend_type: expenseForm.spend_type,
          paid_by: expenseForm.paid_by,
          date: expenseForm.date || null,
        },
      });
      setExpenseForm({
        title: '',
        category: 'Food',
        amount: '',
        spend_type: 'Essential',
        paid_by: '',
        date: new Date().toISOString().slice(0, 10),
      });
      await fetchData();
    } catch (err) {
      alert(err.message);
    }
  };

  const handleDeleteExpense = async (id) => {
    try {
      await apiRequest(`/api/expenses/${id}/`, { method: 'DELETE' });
      await fetchData();
    } catch (err) {
      alert(err.message);
    }
  };

  // Group payer summary for selected trip
  const payerBreakdown = useMemo(() => {
    if (!selectedTrip || (selectedTrip.travelers || 1) <= 1) return [];
    const map = {};
    selectedTripExpenses.forEach((exp) => {
      const who = (exp.paid_by || 'Shared').trim();
      map[who] = (map[who] || 0) + Number(exp.amount);
    });
    return Object.entries(map);
  }, [selectedTrip, selectedTripExpenses]);

  return (
    <div className="space-y-10 animate-fade-in">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-4xl sm:text-5xl font-black text-white">Journeys</h2>
          <p className="text-slate-300 text-sm mt-1">
            Click any trip card to log expenses, check daily pace, and view per-person splits.
          </p>
        </div>

        <button
          onClick={() => {
            setForm(emptyTripForm);
            setEditId(null);
            setErrorMsg('');
            setIsModalOpen(true);
          }}
          className="bg-blue-600 hover:bg-blue-500 text-white px-6 py-3.5 rounded-2xl font-black flex items-center gap-2 shadow-xl shadow-blue-600/25 self-start sm:self-auto"
        >
          <Plus size={18} /> New Trip
        </button>
      </div>

      {/* TRIP CARDS */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {trips.map((trip) => {
          const spent = Number(trip.total_spent || 0);
          const remaining = Number(trip.remaining ?? trip.budget - spent);
          const isExceeded = remaining < 0;
          const isSelected = selectedTripId === trip.id;
          const pct = trip.budget > 0 ? Math.min(100, Math.round((spent / trip.budget) * 100)) : 0;

          return (
            <div
              key={trip.id}
              onClick={() => setSelectedTripId(trip.id)}
              className={`bento-card cursor-pointer space-y-3 relative ${
                isSelected ? 'ring-2 ring-blue-500 border-blue-400/50' : ''
              }`}
            >
              <div className="absolute top-5 right-5 flex gap-2.5">
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    handleEditTrip(trip);
                  }}
                  title="Edit Trip"
                  className="text-slate-300 hover:text-blue-400 p-1"
                >
                  <Pencil size={16} />
                </button>
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    handleDeleteTrip(trip.id);
                  }}
                  title="Delete Trip"
                  className="text-slate-300 hover:text-rose-400 p-1"
                >
                  <Trash2 size={16} />
                </button>
              </div>

              <div className="flex items-center gap-2 pr-14">
                <Globe size={22} className="text-blue-400 shrink-0" />
                <h3 className="text-xl font-black text-white truncate">{trip.name}</h3>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <span className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold border ${getPaceBadgeStyle(trip.pace_status)}`}>
                  {trip.pace_status || 'On Track'}
                </span>
                <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-white/10 text-slate-200">
                  {trip.trip_style || 'Balanced'}
                </span>
                <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-white/10 text-blue-300 flex items-center gap-1">
                  <Users size={11} /> {trip.travelers || 1}
                </span>
              </div>

              <p className="text-xs text-slate-300 flex items-center gap-1.5">
                <Calendar size={13} className="text-slate-400" />
                {trip.start_date && trip.end_date
                  ? `${new Date(trip.start_date).toLocaleDateString()} → ${new Date(trip.end_date).toLocaleDateString()} (${trip.days_total}d)`
                  : 'Flexible Dates'}
              </p>

              {/* Progress with Cushion marker */}
              <div className="space-y-1.5">
                <div className="w-full h-2.5 bg-white/10 rounded-full overflow-hidden relative">
                  <div
                    className={`h-full rounded-full transition-all ${
                      isExceeded
                        ? 'bg-rose-500'
                        : spent > trip.spendable_budget
                        ? 'bg-amber-400'
                        : 'bg-emerald-400'
                    }`}
                    style={{ width: `${pct}%` }}
                  />
                </div>
                <div className="flex justify-between text-xs">
                  <span className="text-slate-300">
                    Spent <b className="text-white">{formatMoney(spent, trip.currency)}</b>
                  </span>
                  <span className="text-blue-300 font-bold">
                    Budget {formatMoney(trip.budget, trip.currency)}
                  </span>
                </div>
              </div>

              <div className="pt-2 border-t border-white/10 grid grid-cols-2 gap-2 text-xs">
                <div>
                  <span className="text-slate-400 block">Per Person</span>
                  <span className="font-bold text-white">
                    {formatMoney(trip.per_person_spent, trip.currency)} / {formatMoney(trip.per_person_budget, trip.currency)}
                  </span>
                </div>
                <div className="text-right">
                  <span className="text-slate-400 block">Safety Cushion ({trip.emergency_buffer_pct}%)</span>
                  <span className={`font-bold ${isExceeded ? 'text-rose-400' : 'text-emerald-400'}`}>
                    {isExceeded
                      ? `Over by ${formatMoney(Math.abs(remaining), trip.currency)}`
                      : `${formatMoney(remaining, trip.currency)} left`}
                  </span>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* SELECTED TRIP DETAIL & QUICK EXPENSE LOG */}
      {selectedTrip && (
        <div className="bento-card space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-white/10 pb-4">
            <div>
              <h3 className="text-2xl font-black text-white">
                {selectedTrip.name} — Expenses &amp; Split
              </h3>
              <p className="text-xs text-slate-300 mt-1 flex flex-wrap items-center gap-3">
                <span className="flex items-center gap-1">
                  <ShieldCheck size={14} className="text-emerald-400" />
                  Spendable Cap: <b className="text-white">{formatMoney(selectedTrip.spendable_budget, selectedTrip.currency)}</b>
                </span>
                {selectedTrip.daily_budget && (
                  <span>
                    Safe Daily Budget: <b className="text-blue-300">{formatMoney(selectedTrip.daily_budget, selectedTrip.currency)}/day</b>
                  </span>
                )}
                {(selectedTrip.travelers || 1) > 1 && (
                  <span>
                    Split ({selectedTrip.travelers} travelers): <b className="text-emerald-300">{formatMoney(selectedTrip.per_person_spent, selectedTrip.currency)}/person</b>
                  </span>
                )}
              </p>
            </div>

            {selectedTripExpenses.length > 0 && (
              <button
                onClick={() =>
                  exportExpensesToCSV(
                    selectedTripExpenses,
                    trips,
                    `${selectedTrip.name.toLowerCase().replace(/\s+/g, '-')}-expenses.csv`
                  )
                }
                className="bg-white/10 hover:bg-white/20 text-white px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-2 self-start"
              >
                <Download size={14} /> Export CSV
              </button>
            )}
          </div>

          {payerBreakdown.length > 0 && (
            <div className="flex flex-wrap gap-2">
              {payerBreakdown.map(([who, amt]) => (
                <div key={who} className="px-3 py-1.5 rounded-xl bg-white/10 text-xs text-slate-200">
                  <span className="font-bold text-white">{who}</span> paid{' '}
                  <span className="text-emerald-300 font-bold">{formatMoney(amt, selectedTrip.currency)}</span>
                </div>
              ))}
            </div>
          )}

          {/* QUICK ADD EXPENSE FORM */}
          <form onSubmit={handleAddExpense} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-3">
            <input
              required
              type="text"
              placeholder="Expense note (e.g. Ferry)"
              className="input-glass lg:col-span-2"
              value={expenseForm.title}
              onChange={(e) => setExpenseForm({ ...expenseForm, title: e.target.value })}
            />

            <select
              className="input-glass"
              value={expenseForm.category}
              onChange={(e) => setExpenseForm({ ...expenseForm, category: e.target.value })}
            >
              {CATEGORIES.map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>

            <select
              className="input-glass"
              value={expenseForm.spend_type}
              onChange={(e) => setExpenseForm({ ...expenseForm, spend_type: e.target.value })}
            >
              {SPEND_TYPES.map((s) => (
                <option key={s.id} value={s.id}>{s.id}</option>
              ))}
            </select>

            <input
              required
              type="number"
              step="0.01"
              min="0.01"
              placeholder={`Amount (${getCurrencySymbol(selectedTrip.currency)})`}
              className="input-glass"
              value={expenseForm.amount}
              onChange={(e) => setExpenseForm({ ...expenseForm, amount: e.target.value })}
            />

            <button className="bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-black rounded-xl py-2.5 px-4 transition-all">
              + Add
            </button>

            {(selectedTrip.travelers || 1) > 1 && (
              <input
                type="text"
                placeholder="Paid by (optional, e.g. Maya)"
                className="input-glass sm:col-span-2"
                value={expenseForm.paid_by}
                onChange={(e) => setExpenseForm({ ...expenseForm, paid_by: e.target.value })}
              />
            )}
          </form>

          {/* EXPENSE LIST */}
          {selectedTripExpenses.length === 0 ? (
            <p className="text-slate-400 text-sm py-4">No expenses logged for {selectedTrip.name} yet.</p>
          ) : (
            <div className="divide-y divide-white/10">
              {selectedTripExpenses.map((exp) => {
                const badge = SPEND_TYPES.find((s) => s.id === exp.spend_type)?.badge || 'bg-white/10 text-white border-white/20';
                return (
                  <div key={exp.id} className="py-3 flex flex-wrap items-center justify-between gap-3">
                    <div className="space-y-0.5">
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-white">
                          {exp.title || exp.category}
                        </span>
                        <span className="text-xs px-2 py-0.5 rounded-full bg-white/10 text-slate-300">
                          {exp.category}
                        </span>
                        <span className={`text-[11px] px-2 py-0.5 rounded-full border font-semibold ${badge}`}>
                          {exp.spend_type || 'Essential'}
                        </span>
                      </div>
                      <p className="text-xs text-slate-400">
                        {exp.date || 'No date'}
                        {exp.paid_by ? ` • Paid by ${exp.paid_by}` : ''}
                      </p>
                    </div>

                    <div className="flex items-center gap-4">
                      <span className="font-black text-emerald-400">
                        {formatMoney(exp.amount, selectedTrip.currency)}
                      </span>
                      <button
                        onClick={() => handleDeleteExpense(exp.id)}
                        className="text-slate-400 hover:text-rose-400 transition-colors"
                        title="Delete expense"
                      >
                        <Trash2 size={15} />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* ADD / EDIT TRIP MODAL */}
      <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} maxWidth="max-w-lg">
        <h3 className="text-2xl font-black text-white mb-5 pr-8">
          {editId ? 'Edit Trip' : 'Plan New Trip'}
        </h3>

            {errorMsg && (
              <div className="mb-4 p-3 rounded-xl bg-rose-500/20 border border-rose-400/30 text-rose-200 text-sm">
                {errorMsg}
              </div>
            )}

            <form onSubmit={handleSaveTrip} className="space-y-4">
              <div>
                <label className="text-xs text-slate-300 font-bold uppercase">Destination</label>
                <input
                  required
                  placeholder="e.g. Goa, Tokyo, Swiss Alps"
                  className="input-glass w-full mt-1"
                  value={form.dest}
                  onChange={(e) => setForm({ ...form, dest: e.target.value })}
                />
              </div>

              {/* TRIP STYLE PRESETS */}
              <div>
                <label className="text-xs text-slate-300 font-bold uppercase block mb-2">
                  Trip Style Preset
                </label>
                <div className="flex flex-wrap gap-2">
                  {TRIP_STYLES.map((style) => (
                    <button
                      type="button"
                      key={style.id}
                      onClick={() =>
                        setForm({
                          ...form,
                          trip_style: style.id,
                          emergency_buffer_pct: style.buffer,
                        })
                      }
                      className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition-all ${
                        form.trip_style === style.id
                          ? 'bg-blue-600 border-blue-400 text-white'
                          : 'bg-white/5 border-white/15 text-slate-300 hover:bg-white/10'
                      }`}
                    >
                      {style.label}
                    </button>
                  ))}
                </div>
                <p className="text-[11px] text-slate-400 mt-1.5">
                  {TRIP_STYLES.find((s) => s.id === form.trip_style)?.hint}
                </p>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-xs text-slate-300 font-bold uppercase">Start Date</label>
                  <input
                    type="date"
                    required
                    className="input-glass w-full mt-1"
                    value={form.start_date}
                    onChange={(e) => setForm({ ...form, start_date: e.target.value })}
                  />
                </div>
                <div>
                  <label className="text-xs text-slate-300 font-bold uppercase">End Date</label>
                  <input
                    type="date"
                    required
                    className="input-glass w-full mt-1"
                    value={form.end_date}
                    onChange={(e) => setForm({ ...form, end_date: e.target.value })}
                  />
                </div>
              </div>

              {conflictTrip && (
                <div className="text-amber-300 bg-amber-500/15 border border-amber-400/30 p-2.5 rounded-xl text-xs font-semibold">
                  Dates overlap with existing trip: <b>{conflictTrip.name}</b>
                </div>
              )}

              <div className="grid grid-cols-3 gap-3">
                <div className="col-span-2">
                  <label className="text-xs text-slate-300 font-bold uppercase">Total Budget</label>
                  <input
                    required
                    type="number"
                    min="1"
                    step="0.01"
                    placeholder="e.g. 25000"
                    className="input-glass w-full mt-1"
                    value={form.budget}
                    onChange={(e) => setForm({ ...form, budget: e.target.value })}
                  />
                </div>
                <div>
                  <label className="text-xs text-slate-300 font-bold uppercase">Currency</label>
                  <select
                    className="input-glass w-full mt-1"
                    value={form.currency}
                    onChange={(e) => setForm({ ...form, currency: e.target.value })}
                  >
                    {Object.entries(CURRENCIES).map(([code, meta]) => (
                      <option key={code} value={code}>{meta.label}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-xs text-slate-300 font-bold uppercase">Travelers (Split)</label>
                  <input
                    type="number"
                    min="1"
                    max="50"
                    className="input-glass w-full mt-1"
                    value={form.travelers}
                    onChange={(e) => setForm({ ...form, travelers: e.target.value })}
                  />
                </div>
                <div>
                  <label className="text-xs text-slate-300 font-bold uppercase">
                    Safety Cushion ({form.emergency_buffer_pct}%)
                  </label>
                  <input
                    type="range"
                    min="0"
                    max="30"
                    step="5"
                    className="w-full mt-3 accent-blue-500"
                    value={form.emergency_buffer_pct}
                    onChange={(e) => setForm({ ...form, emergency_buffer_pct: e.target.value })}
                  />
                </div>
              </div>

              <button
                disabled={Boolean(conflictTrip)}
                className={`w-full py-3.5 rounded-xl font-black text-base transition-all ${
                  conflictTrip
                    ? 'bg-slate-600 text-slate-300 cursor-not-allowed'
                    : 'bg-blue-600 hover:bg-blue-500 text-white shadow-lg shadow-blue-600/25'
                }`}
              >
                {editId ? 'Update Trip' : 'Save Trip'}
              </button>
            </form>
      </Modal>
    </div>
  );
}
