import React from 'react';

export default function SkillChip({ children }) {
  return (
    <span className="inline-flex items-center rounded-full border border-[var(--border-soft)] bg-[var(--surface-secondary)] px-4 py-2 text-sm font-semibold tracking-[-0.01em] text-[var(--text-primary)] shadow-[var(--shadow-sm)] backdrop-blur-xl transition-all duration-300 hover:-translate-y-0.5 hover:border-[var(--accent)]/30 hover:text-[var(--accent)]">
      {children}
    </span>
  );
}
