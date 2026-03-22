import React from 'react';
import DeveloperCard from './DeveloperCard.jsx';
import ExperienceTimeline from './ExperienceTimeline.jsx';
import SkillChip from './SkillChip.jsx';

const developer = {
  name: 'Animesh Mishra',
  title: 'Pharmaceutical Management Student | B.Pharm (Honours)',
  bio: 'Pharmacy graduate and MBA-PM student with QC experience (HPLC, GC, UV-Vis, GMP), IIT Hyderabad-certified in ICD-10-CM, and interested in AI-driven digital healthcare development and drug safety analytics.',
};

const experience = [
  {
    title: 'QC Analyst',
    role: 'Quality Control and analytical workflow exposure',
    period: 'Pharma QC',
    description:
      'Worked with HPLC, GC, UV-Vis, and GMP-oriented quality review workflows, focusing on structured documentation and pharmaceutical process discipline.',
  },
  {
    title: 'Medical Coding Analyst',
    role: 'ICD-10-CM aligned healthcare classification work',
    period: 'Clinical Data',
    description:
      'Applied coding logic, medical terminology understanding, and clean interpretation of patient and treatment documentation with accuracy-first thinking.',
  },
  {
    title: 'Pharma Trainee',
    role: 'Pharmaceutical operations and communication support',
    period: 'Training',
    description:
      'Built practical exposure across pharmaceutical management, reporting, communication, and cross-functional healthcare problem solving.',
  },
];

const skills = [
  'QC',
  'ICD-10-CM',
  'GMP',
  'HPLC',
  'GC',
  'UV-Vis',
  'Communication',
  'Excel',
  'PowerPoint',
];

const achievements = [
  'B.Pharm (Honours)',
  'IIT Hyderabad certification in ICD-10-CM',
];

const LINKEDIN_URL = '#';

export default function AboutDeveloperScreen() {
  return (
    <main className="min-h-screen bg-[var(--bg-canvas)] px-4 py-10 sm:px-6 lg:px-8">
      <div className="mx-auto flex max-w-6xl flex-col gap-8">
        <DeveloperCard developer={developer} linkedInUrl={LINKEDIN_URL} />

        <div className="grid gap-8 lg:grid-cols-[1.15fr_0.85fr]">
          <section className="rounded-[32px] border border-[var(--border-soft)] bg-[var(--glass-bg)] p-7 shadow-[var(--shadow-lg)] backdrop-blur-2xl">
            <div className="mb-6 flex flex-col gap-2">
              <span className="text-xs font-bold uppercase tracking-[0.18em] text-[var(--accent)]">
                Experience
              </span>
              <h2 className="text-2xl font-semibold tracking-[-0.03em] text-[var(--text-primary)]">
                Professional journey
              </h2>
            </div>
            <ExperienceTimeline items={experience} />
          </section>

          <div className="flex flex-col gap-8">
            <section className="rounded-[32px] border border-[var(--border-soft)] bg-[var(--glass-bg)] p-7 shadow-[var(--shadow-lg)] backdrop-blur-2xl">
              <div className="mb-5 flex flex-col gap-2">
                <span className="text-xs font-bold uppercase tracking-[0.18em] text-[var(--success)]">
                  Skills
                </span>
                <h2 className="text-2xl font-semibold tracking-[-0.03em] text-[var(--text-primary)]">
                  Core strengths
                </h2>
              </div>
              <div className="flex flex-wrap gap-3">
                {skills.map((skill) => (
                  <SkillChip key={skill}>{skill}</SkillChip>
                ))}
              </div>
            </section>

            <section className="rounded-[32px] border border-[var(--border-soft)] bg-[var(--glass-bg)] p-7 shadow-[var(--shadow-lg)] backdrop-blur-2xl">
              <div className="mb-5 flex flex-col gap-2">
                <span className="text-xs font-bold uppercase tracking-[0.18em] text-[var(--accent-strong)]">
                  Achievements
                </span>
                <h2 className="text-2xl font-semibold tracking-[-0.03em] text-[var(--text-primary)]">
                  Academic highlights
                </h2>
              </div>
              <div className="flex flex-col gap-4">
                {achievements.map((achievement) => (
                  <div
                    key={achievement}
                    className="rounded-[24px] border border-[var(--border-soft)] bg-[var(--surface-secondary)] px-5 py-4 text-sm font-medium leading-7 text-[var(--text-primary)]"
                  >
                    {achievement}
                  </div>
                ))}
              </div>
            </section>
          </div>
        </div>
      </div>
    </main>
  );
}
