import React from 'react';

export default function ExperienceTimeline({ items }) {
  return (
    <div className="relative flex flex-col gap-6 before:absolute before:left-[11px] before:top-2 before:h-[calc(100%-16px)] before:w-px before:bg-gradient-to-b before:from-sky-300 before:via-sky-200 before:to-emerald-200">
      {items.map((item) => (
        <article
          key={item.title}
          className="relative ml-8 rounded-[28px] border border-white/80 bg-white/70 p-5 shadow-[0_18px_40px_rgba(18,52,95,0.12)] backdrop-blur-xl transition-all duration-300 hover:-translate-y-1"
        >
          <span className="absolute -left-[33px] top-6 h-3.5 w-3.5 rounded-full border-4 border-sky-50 bg-sky-500 shadow-[0_0_0_6px_rgba(47,147,255,0.12)]" />
          <div className="flex flex-col gap-2">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h3 className="text-lg font-semibold tracking-[-0.02em] text-slate-900">
                {item.title}
              </h3>
              <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold uppercase tracking-[0.14em] text-slate-500">
                {item.period}
              </span>
            </div>
            <p className="text-sm font-medium text-sky-700">{item.role}</p>
            <p className="text-sm leading-7 text-slate-600">{item.description}</p>
          </div>
        </article>
      ))}
    </div>
  );
}
