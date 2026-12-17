import React from 'react';
import { Sparkles, ShieldCheck, Users, TrendingUp } from 'lucide-react';

export default function Landing({ onStart, onDemo, demoLoading }) {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center py-16 px-4 text-center animate-fade-in">
      <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/10 border border-white/15 text-xs font-bold uppercase tracking-widest text-blue-300 mb-6">
        <Sparkles size={14} /> Smart Trip Budgeting &amp; Group Split
      </div>

      <h1 className="text-6xl sm:text-8xl font-black tracking-tighter text-white mb-4">
        Travel<span className="text-blue-400">Wise</span>
      </h1>

      <p className="text-slate-300 font-semibold uppercase tracking-[0.25em] text-xs sm:text-sm mb-10">
        Plan • Pace • Split • Visualize
      </p>

      <div className="flex flex-col sm:flex-row items-center gap-4">
        <button
          onClick={onStart}
          className="bg-blue-600 hover:bg-blue-500 text-white px-10 py-4 rounded-full font-black text-lg transition-all duration-300 shadow-2xl shadow-blue-600/30 active:scale-95"
        >
          START PLANNING
        </button>

        <button
          onClick={onDemo}
          disabled={demoLoading}
          className="bg-white/10 hover:bg-white/20 border border-white/20 text-white px-8 py-4 rounded-full font-bold text-base transition-all duration-300 backdrop-blur-md active:scale-95 disabled:opacity-60"
        >
          {demoLoading ? 'Loading Demo...' : 'Try Live Demo'}
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-5xl w-full mt-16">
        <div className="bento-card text-left space-y-2">
          <ShieldCheck className="text-emerald-400" size={26} />
          <h3 className="font-black text-xl text-white">Safety Cushion &amp; Daily Pace</h3>
          <p className="text-slate-300 text-sm leading-relaxed">
            Reserve an emergency buffer automatically and see your true safe daily spend in real time.
          </p>
        </div>

        <div className="bento-card text-left space-y-2">
          <Users className="text-blue-400" size={26} />
          <h3 className="font-black text-xl text-white">Group Split &amp; Multi-Currency</h3>
          <p className="text-slate-300 text-sm leading-relaxed">
            Plan trips in INR, USD, EUR, JPY &amp; more with instant per-person cost and payer tracking.
          </p>
        </div>

        <div className="bento-card text-left space-y-2">
          <TrendingUp className="text-pink-400" size={26} />
          <h3 className="font-black text-xl text-white">Value-of-Spend Insights</h3>
          <p className="text-slate-300 text-sm leading-relaxed">
            Tag expenses as Essential, Experience, or Splurge and export clean CSV trip reports anytime.
          </p>
        </div>
      </div>
    </div>
  );
}
