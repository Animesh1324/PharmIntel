import React from 'react';

export default function ExperienceTimeline({ items }) {
  return (
    <div className="relative flex flex-col gap-6 before:absolute before:left-[11px] before:top-2 before:h-[calc(100%-16px)] before:w-px before:bg-gradient-to-b before:from-[var(--accent)] before:via-[var(--accent-strong)] before:to-[var(--success)]">
      {items.map((item) => (
        <article
          key={item.title}
          className="relative ml-8 rounded-[28px] border border-[var(--border-soft)] bg-[var(--surface-secondary)] p-5 shadow-[var(--shadow-md)] backdrop-blur-xl transition-all duration-300 hover:-translate-y-1"
        >
          <span className="absolute -left-[33px] top-6 h-3.5 w-3.5 rounded-full border-4 border-[var(--bg-canvas)] bg-[var(--accent)] shadow-[0_0_0_6px_rgba(96,165,250,0.12)]" />
          <div className="flex flex-col gap-2">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h3 className="text-lg font-semibold tracking-[-0.02em] text-[var(--text-primary)]">
                {item.title}
              </h3>
              <span className="rounded-full bg-[var(--surface-tertiary)] px-3 py-1 text-xs font-semibold uppercase tracking-[0.14em] text-[var(--text-secondary)]">
                {item.period}
              </span>
            </div>
            <p className="text-sm font-medium text-[var(--accent)]">{item.role}</p>
            <p className="text-sm leading-7 text-[var(--text-secondary)]">{item.description}</p>
          </div>
        </article>
      ))}
    </div>
  );
}
