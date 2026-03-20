import React from 'react';

export default function DeveloperCard({ developer, linkedInUrl = '#' }) {
  return (
    <section className="relative overflow-hidden rounded-[32px] border border-sky-100/80 bg-white/75 p-8 shadow-[0_28px_64px_rgba(18,48,90,0.16)] backdrop-blur-2xl">
      <div className="pointer-events-none absolute -right-16 -top-16 h-40 w-40 rounded-full bg-sky-200/40 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-20 -left-12 h-44 w-44 rounded-full bg-emerald-200/30 blur-3xl" />

      <div className="relative flex flex-col gap-5">
        <span className="inline-flex w-fit items-center rounded-full bg-sky-500/10 px-3 py-1 text-xs font-bold uppercase tracking-[0.18em] text-sky-700">
          About the Developer
        </span>

        <div className="flex flex-col gap-3">
          <h1 className="text-4xl font-bold tracking-[-0.05em] text-slate-900 sm:text-5xl">
            {developer.name}
          </h1>
          <p className="text-base font-semibold text-slate-600 sm:text-lg">
            {developer.title}
          </p>
        </div>

        <p className="max-w-3xl text-[15px] leading-8 text-slate-600 sm:text-base">
          {developer.bio}
        </p>

        <div className="flex flex-wrap gap-3 pt-2">
          <span className="rounded-full border border-emerald-200/80 bg-emerald-50/80 px-4 py-2 text-sm font-semibold text-emerald-700">
            AI-driven digital healthcare
          </span>
          <span className="rounded-full border border-sky-200/80 bg-sky-50/80 px-4 py-2 text-sm font-semibold text-sky-700">
            Drug safety analytics
          </span>
        </div>

        <div className="pt-3">
          <a
            className="inline-flex items-center justify-center rounded-full bg-gradient-to-r from-sky-500 via-blue-500 to-emerald-400 px-6 py-3 text-sm font-semibold tracking-[-0.01em] text-white shadow-[0_18px_30px_rgba(47,147,255,0.24)] transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_22px_38px_rgba(47,147,255,0.3)]"
            href={linkedInUrl}
            rel="noreferrer"
            target="_blank"
          >
            View LinkedIn
          </a>
        </div>
      </div>
    </section>
  );
}
