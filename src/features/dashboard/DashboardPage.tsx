import React from 'react';
import { useNavigate } from 'react-router-dom';
import { PremiumSectionCard } from '../../ui-kit';
import styles from './DashboardPage.module.css';

type DashboardAction = {
  title: string;
  description: string;
  cta: string;
  path: string;
  icon: string;
};

const actions: DashboardAction[] = [
  {
    title: 'Scan Medicines',
    description: 'Use camera-assisted flow for medicine packs and barcode insights.',
    cta: 'Open scanner',
    path: '/search',
    icon: '📷',
  },
  {
    title: 'Prescription Scanner',
    description: 'AI OCR with interpretation and contextual safety review.',
    cta: 'Scan prescription',
    path: '/chat-assistant',
    icon: '🧾',
  },
  {
    title: 'Check Interactions & Safety Alerts',
    description: 'Cross-check interactions, risks, and contraindication signals quickly.',
    cta: 'Check safety',
    path: '/comparisons',
    icon: '🛡️',
  },
  {
    title: 'Find Cheapest Medicine Alternatives (India)',
    description: 'Compare options and identify practical lower-cost alternatives.',
    cta: 'Compare prices',
    path: '/analytics',
    icon: '🇮🇳',
  },
  {
    title: 'Explore Health Articles',
    description: 'Read trusted education cards styled for calm, focused learning.',
    cta: 'Read articles',
    path: '/articles',
    icon: '📚',
  },
];

const DashboardPage: React.FC = () => {
  const navigate = useNavigate();

  return (
    <div className={styles['root']}>
      <header className={styles['topHeader']}>
        <div>
          <p className={styles['eyebrow']}>Premium Dashboard</p>
          <h1>Hello Animesh 👋</h1>
        </div>
        <div className={styles['aiStatus']}>
          <span className={styles['pulse']} />
          AI Powered
        </div>
      </header>

      <section className={styles['grid']} aria-label="Dashboard actions">
        {actions.map((item) => (
          <PremiumSectionCard
            key={item.title}
            title={item.title}
            description={item.description}
            icon={item.icon}
            ctaLabel={item.cta}
            onAction={() => navigate(item.path)}
          />
        ))}
      </section>
    </div>
  );
};

export default DashboardPage;

