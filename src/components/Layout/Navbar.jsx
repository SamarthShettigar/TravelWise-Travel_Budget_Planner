import React from 'react';
import { Compass } from 'lucide-react';

export default function Navbar({ active, setActive }) {
  const menu = ['dashboard', 'trips', 'expenses', 'reports', 'profile'];

  return (
    <nav className="fixed top-4 sm:top-6 left-1/2 -translate-x-1/2 z-40 glass-panel px-3 sm:px-5 py-2.5 rounded-full flex items-center gap-1 sm:gap-2 max-w-[95vw] overflow-x-auto">
      <button
        onClick={() => setActive('dashboard')}
        className="hidden sm:flex items-center gap-2 pr-3 mr-1 border-r border-white/15 text-white font-black tracking-tight text-sm"
      >
        <Compass size={18} className="text-blue-400" />
        TravelWise
      </button>

      {menu.map((m) => (
        <button
          key={m}
          onClick={() => setActive(m)}
          className={`text-[11px] sm:text-xs font-extrabold uppercase tracking-wider px-3 sm:px-4 py-2 rounded-full transition-all whitespace-nowrap ${
            active === m
              ? 'bg-blue-600 text-white shadow-lg shadow-blue-600/30'
              : 'text-slate-300 hover:text-white hover:bg-white/10'
          }`}
        >
          {m}
        </button>
      ))}
    </nav>
  );
}
