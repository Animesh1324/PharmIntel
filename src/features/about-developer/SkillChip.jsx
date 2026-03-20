import React from 'react';

export default function SkillChip({ children }) {
  return (
    <span className="inline-flex items-center rounded-full border border-sky-200/70 bg-white/70 px-4 py-2 text-sm font-semibold tracking-[-0.01em] text-slate-700 shadow-[0_10px_26px_rgba(20,54,98,0.09)] backdrop-blur-xl transition-all duration-300 hover:-translate-y-0.5 hover:border-sky-300/80 hover:text-slate-900">
      {children}
    </span>
  );
}
