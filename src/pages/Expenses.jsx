import React, { useState, useEffect, useMemo } from 'react';
import { Plus, Pencil, Trash2, Search, Download } from 'lucide-react';
import Modal from '../components/UI/Modal';
import { apiRequest } from '../api/client';
import {
  CATEGORIES,
  SPEND_TYPES,
  formatMoney,
  exportExpensesToCSV,
} from '../utils/currency';

const emptyExpenseForm = () => ({
  title: '',
  category: 'Food',
  amount: '',
  trip: '',
  spend_type: 'Essential',
  date: new Date().toISOString().slice(0, 10),
  paid_by: '',
});

export default function Expenses() {
  const [expenses, setExpenses] = useState([]);
  const [trips, setTrips] = useState([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editId, setEditId] = useState(null);
  const [form, setForm] = useState(emptyExpenseForm);

  const [search, setSearch] = useState('');
  const [tripFilter, setTripFilter] = useState('');
  const [typeFilter, setTypeFilter] = useState('');

  const fetchAll = async () => {
    try {
      const [expData, tripData] = await Promise.all([
        apiRequest('/api/expenses/'),
        apiRequest('/api/trips/'),
      ]);
      setExpenses(Array.isArray(expData) ? expData : []);
      setTrips(Array.isArray(tripData) ? tripData : []);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    let active = true;
    const init = async () => {
      try {
        const [expData, tripData] = await Promise.all([
          apiRequest('/api/expenses/'),
          apiRequest('/api/trips/'),
        ]);
        if (!active) return;
        setExpenses(Array.isArray(expData) ? expData : []);
        setTrips(Array.isArray(tripData) ? tripData : []);
      } catch (err) {
        console.error(err);
      }
    };
    init();
    return () => {
      active = false;
    };
  }, []);

  const tripMap = useMemo(() => Object.fromEntries(trips.map((t) => [t.id, t])), [trips]);

  const filteredExpenses = useMemo(() => {
    return expenses.filter((exp) => {
      if (tripFilter && String(exp.trip) !== String(tripFilter)) return false;
      if (typeFilter && exp.spend_type !== typeFilter) return false;
      if (search.trim()) {
        const q = search.toLowerCase();
        const tripName = (exp.trip_name || tripMap[exp.trip]?.name || '').toLowerCase();
        const title = (exp.title || '').toLowerCase();
        const cat = (exp.category || '').toLowerCase();
        const paidBy = (exp.paid_by || '').toLowerCase();
        if (!tripName.includes(q) && !title.includes(q) && !cat.includes(q) && !paidBy.includes(q)) {
          return false;
        }
      }
      return true;
    });
  }, [expenses, tripFilter, typeFilter, search, tripMap]);

  const handleSave = async (e) => {
    e.preventDefault();
    try {
      const url = editId ? `/api/expenses/${editId}/` : '/api/expenses/';
      const method = editId ? 'PUT' : 'POST';
      await apiRequest(url, {
        method,
        body: {
          title: form.title,
          category: form.category,
          amount: parseFloat(form.amount),
          trip: Number(form.trip),
          spend_type: form.spend_type,
          date: form.date || null,
          paid_by: form.paid_by,
        },
      });
      setIsModalOpen(false);
      setForm(emptyExpenseForm());
      setEditId(null);
      await fetchAll();
    } catch (err) {
      alert(err.message);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this expense?')) return;
    try {
      await apiRequest(`/api/expenses/${id}/`, { method: 'DELETE' });
      await fetchAll();
    } catch (err) {
      alert(err.message);
    }
  };

  const handleEdit = (exp) => {
    setForm({
      title: exp.title || '',
      category: exp.category,
      amount: exp.amount,
      trip: exp.trip,
      spend_type: exp.spend_type || 'Essential',
      date: exp.date || '',
      paid_by: exp.paid_by || '',
    });
    setEditId(exp.id);
    setIsModalOpen(true);
  };

  return (
    <div className="space-y-8 animate-fade-in">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-4xl sm:text-5xl font-black text-white">Expense Logs</h2>
          <p className="text-slate-300 text-sm mt-1">
            Search, tag by spend value, and export your travel expenses.
          </p>
        </div>

        <div className="flex gap-3">
          {filteredExpenses.length > 0 && (
            <button
              onClick={() => exportExpensesToCSV(filteredExpenses, trips)}
              className="bg-white/10 hover:bg-white/20 text-white px-4 py-3 rounded-2xl font-bold text-sm flex items-center gap-2 border border-white/15"
            >
              <Download size={16} /> CSV
            </button>
          )}
          <button
            onClick={() => {
              setForm({
                ...emptyExpenseForm(),
                trip: trips[0]?.id || '',
              });
              setEditId(null);
              setIsModalOpen(true);
            }}
            className="bg-emerald-500 hover:bg-emerald-400 text-slate-950 px-6 py-3 rounded-2xl font-black flex items-center gap-2 shadow-lg shadow-emerald-500/20"
          >
            <Plus size={18} /> Add Entry
          </button>
        </div>
      </div>

      {/* FILTERS */}
      <div className="bento-card !p-4 grid grid-cols-1 md:grid-cols-4 gap-3">
        <div className="relative md:col-span-2">
          <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            placeholder="Search note, trip, category, or payer..."
            className="input-glass w-full pl-10"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <select
          className="input-glass"
          value={tripFilter}
          onChange={(e) => setTripFilter(e.target.value)}
        >
          <option value="">All Trips</option>
          {trips.map((t) => (
            <option key={t.id} value={t.id}>{t.name}</option>
          ))}
        </select>

        <select
          className="input-glass"
          value={typeFilter}
          onChange={(e) => setTypeFilter(e.target.value)}
        >
          <option value="">All Value Tags</option>
          {SPEND_TYPES.map((s) => (
            <option key={s.id} value={s.id}>{s.id}</option>
          ))}
        </select>
      </div>

      {/* TABLE */}
      <div className="bento-card !p-0 overflow-x-auto">
        <table className="w-full text-left min-w-[680px]">
          <thead>
            <tr className="border-b border-white/10">
              <th className="p-5">Note / Category</th>
              <th className="p-5">Trip</th>
              <th className="p-5">Value Tag</th>
              <th className="p-5">Date / Paid By</th>
              <th className="p-5">Amount</th>
              <th className="p-5 text-center">Actions</th>
            </tr>
          </thead>
          <tbody>
            {filteredExpenses.length === 0 ? (
              <tr>
                <td colSpan={6} className="p-8 text-center text-slate-400 text-sm">
                  No matching expenses found.
                </td>
              </tr>
            ) : (
              filteredExpenses.map((exp) => {
                const trip = tripMap[exp.trip];
                const currency = exp.trip_currency || trip?.currency || 'INR';
                const badge =
                  SPEND_TYPES.find((s) => s.id === exp.spend_type)?.badge ||
                  'bg-white/10 text-white border-white/20';

                return (
                  <tr key={exp.id} className="glass-table-row">
                    <td className="p-5">
                      <div className="font-bold text-white">{exp.title || exp.category}</div>
                      <div className="text-xs text-slate-400">{exp.category}</div>
                    </td>
                    <td className="p-5 text-slate-200 text-sm">
                      {exp.trip_name || trip?.name || 'Unknown'}
                    </td>
                    <td className="p-5">
                      <span className={`text-xs px-2.5 py-0.5 rounded-full border font-semibold ${badge}`}>
                        {exp.spend_type || 'Essential'}
                      </span>
                    </td>
                    <td className="p-5 text-xs text-slate-300">
                      <div>{exp.date || '—'}</div>
                      {exp.paid_by && <div className="text-slate-400">Paid by {exp.paid_by}</div>}
                    </td>
                    <td className="p-5 text-emerald-400 font-black">
                      {formatMoney(exp.amount, currency)}
                    </td>
                    <td className="p-5">
                      <div className="flex justify-center gap-4">
                        <button
                          onClick={() => handleEdit(exp)}
                          className="text-blue-400 hover:text-blue-300"
                          title="Edit"
                        >
                          <Pencil size={16} />
                        </button>
                        <button
                          onClick={() => handleDelete(exp.id)}
                          className="text-rose-400 hover:text-rose-300"
                          title="Delete"
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {/* MODAL */}
      <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} maxWidth="max-w-md">
        <h3 className="text-2xl font-black text-white mb-5 pr-8">
          {editId ? 'Edit Expense' : 'Add Expense'}
        </h3>

            <form onSubmit={handleSave} className="space-y-4">
              <div>
                <label className="text-xs text-slate-300 font-bold uppercase">Trip</label>
                <select
                  required
                  className="input-glass w-full mt-1"
                  value={form.trip}
                  onChange={(e) => setForm({ ...form, trip: e.target.value })}
                >
                  <option value="">Select Trip</option>
                  {trips.map((t) => (
                    <option key={t.id} value={t.id}>
                      {t.name} ({t.currency})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="text-xs text-slate-300 font-bold uppercase">Description / Note</label>
                <input
                  required
                  type="text"
                  placeholder="e.g. Street Ramen, Train Ticket"
                  className="input-glass w-full mt-1"
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs text-slate-300 font-bold uppercase">Category</label>
                  <select
                    className="input-glass w-full mt-1"
                    value={form.category}
                    onChange={(e) => setForm({ ...form, category: e.target.value })}
                  >
                    {CATEGORIES.map((c) => (
                      <option key={c} value={c}>{c}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="text-xs text-slate-300 font-bold uppercase">Value Tag</label>
                  <select
                    className="input-glass w-full mt-1"
                    value={form.spend_type}
                    onChange={(e) => setForm({ ...form, spend_type: e.target.value })}
                  >
                    {SPEND_TYPES.map((s) => (
                      <option key={s.id} value={s.id}>{s.id}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs text-slate-300 font-bold uppercase">Amount</label>
                  <input
                    required
                    type="number"
                    min="0.01"
                    step="0.01"
                    placeholder="Amount"
                    className="input-glass w-full mt-1"
                    value={form.amount}
                    onChange={(e) => setForm({ ...form, amount: e.target.value })}
                  />
                </div>

                <div>
                  <label className="text-xs text-slate-300 font-bold uppercase">Date</label>
                  <input
                    type="date"
                    className="input-glass w-full mt-1"
                    value={form.date}
                    onChange={(e) => setForm({ ...form, date: e.target.value })}
                  />
                </div>
              </div>

              <div>
                <label className="text-xs text-slate-300 font-bold uppercase">Paid By (Optional)</label>
                <input
                  type="text"
                  placeholder="e.g. You, Maya"
                  className="input-glass w-full mt-1"
                  value={form.paid_by}
                  onChange={(e) => setForm({ ...form, paid_by: e.target.value })}
                />
              </div>

              <button className="w-full bg-emerald-500 hover:bg-emerald-400 text-slate-950 py-3.5 rounded-xl font-black text-base transition-all">
                {editId ? 'Update Expense' : 'Save Expense'}
              </button>
            </form>
      </Modal>
    </div>
  );
}
