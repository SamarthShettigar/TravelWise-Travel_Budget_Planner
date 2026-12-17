export const CURRENCIES = {
  INR: { symbol: '₹', label: 'INR (₹)' },
  USD: { symbol: '$', label: 'USD ($)' },
  EUR: { symbol: '€', label: 'EUR (€)' },
  GBP: { symbol: '£', label: 'GBP (£)' },
  JPY: { symbol: '¥', label: 'JPY (¥)' },
  AED: { symbol: 'د.إ', label: 'AED (د.إ)' },
  THB: { symbol: '฿', label: 'THB (฿)' },
  SGD: { symbol: 'S$', label: 'SGD (S$)' },
};

export const TRIP_STYLES = [
  { id: 'Backpacker', label: 'Backpacker', buffer: 15, hint: 'Lean daily spending + 15% safety cushion' },
  { id: 'Weekend', label: 'Weekend Escape', buffer: 5, hint: 'Short burst trip + 5% cushion' },
  { id: 'Balanced', label: 'Balanced', buffer: 10, hint: 'Comfort + experiences with 10% cushion' },
  { id: 'Luxury', label: 'Luxury', buffer: 10, hint: 'Higher stay & dining comfort + 10% cushion' },
  { id: 'Workation', label: 'Workation', buffer: 12, hint: 'Longer stay + coworking + 12% cushion' },
];

export const CATEGORIES = ['Food', 'Transport', 'Stay', 'Shopping', 'Other'];

export const SPEND_TYPES = [
  { id: 'Essential', color: '#38bdf8', badge: 'bg-sky-500/20 text-sky-300 border-sky-400/30' },
  { id: 'Experience', color: '#10b981', badge: 'bg-emerald-500/20 text-emerald-300 border-emerald-400/30' },
  { id: 'Splurge', color: '#f472b6', badge: 'bg-pink-500/20 text-pink-300 border-pink-400/30' },
];

export const CATEGORY_COLORS = {
  Food: '#10b981',
  Stay: '#3b82f6',
  Transport: '#f59e0b',
  Shopping: '#8b5cf6',
  Other: '#94a3b8',
};

export function getCurrencySymbol(code = 'INR') {
  return CURRENCIES[code]?.symbol || '₹';
}

export function formatMoney(amount, currency = 'INR') {
  const sym = getCurrencySymbol(currency);
  const num = Number(amount || 0);
  const formatted = Number.isInteger(num)
    ? num.toLocaleString('en-IN')
    : num.toLocaleString('en-IN', { minimumFractionDigits: 0, maximumFractionDigits: 2 });
  return `${sym}${formatted}`;
}

export function getPaceBadgeStyle(status) {
  switch (status) {
    case 'On Track':
      return 'bg-emerald-500/20 text-emerald-300 border-emerald-400/30';
    case 'Upcoming':
      return 'bg-sky-500/20 text-sky-300 border-sky-400/30';
    case 'Fast Pace':
      return 'bg-amber-500/20 text-amber-300 border-amber-400/30';
    case 'In Cushion':
      return 'bg-orange-500/20 text-orange-300 border-orange-400/30';
    case 'Over Budget':
      return 'bg-rose-500/20 text-rose-300 border-rose-400/30';
    default:
      return 'bg-white/10 text-white/80 border-white/20';
  }
}

export function exportExpensesToCSV(expenses, trips = [], filename = 'travelwise-expenses.csv') {
  const tripMap = Object.fromEntries(trips.map((t) => [t.id, t]));
  const headers = ['Date', 'Trip', 'Title', 'Category', 'Spend Type', 'Paid By', 'Currency', 'Amount'];
  const rows = expenses.map((e) => {
    const t = tripMap[e.trip];
    return [
      e.date || '',
      e.trip_name || t?.name || '',
      e.title || '',
      e.category || '',
      e.spend_type || 'Essential',
      e.paid_by || '',
      e.trip_currency || t?.currency || 'INR',
      e.amount,
    ].map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(',');
  });
  const csv = [headers.join(','), ...rows].join('\n');
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}
