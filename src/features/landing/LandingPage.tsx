import React, { memo, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { GlassCard, NeoButton } from '../../ui-kit';
import styles from './LandingPage.module.css';

type Capability = {
  title: string;
  description: string;
  icon: string;
};

const capabilities: Capability[] = [
  {
    title: 'Medicine Scanner',
    description: 'Scan prescriptions and medicine packs for quick AI-assisted interpretation.',
    icon: '📷',
  },
  {
    title: 'Universal Medicine Database',
    description: 'Search a rich medicine catalog with dosage, pricing, and alternatives.',
    icon: '💊',
  },
  {
    title: 'Disease, Safety & Interaction Checker',
    description: 'Detect major interactions, contraindications, and risk signals in seconds.',
    icon: '🛡️',
  },
  {
    title: 'Real-Time Health Articles & Learning',
    description: 'Explore practical, trusted educational content for patients and clinicians.',
    icon: '📚',
  },
  {
    title: 'Doctor-friendly Dashboard',
    description: 'Access high-signal cards and premium insights for clinical review workflows.',
    icon: '🩺',
  },
];

const LandingPage: React.FC = () => {
  const navigate = useNavigate();
  const infoRef = useRef<HTMLElement | null>(null);
  const [touchStartY, setTouchStartY] = useState<number | null>(null);
  const [touchEndY, setTouchEndY] = useState<number | null>(null);

  const minSwipeDistance = 42;

  const onTouchStart = (e: React.TouchEvent<HTMLDivElement>) => {
    setTouchEndY(null);
    setTouchStartY(e.targetTouches[0]?.clientY ?? null);
  };

  const onTouchMove = (e: React.TouchEvent<HTMLDivElement>) => {
    setTouchEndY(e.targetTouches[0]?.clientY ?? null);
  };

  const revealCapabilities = () => {
    infoRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const onTouchEnd = () => {
    if (touchStartY == null || touchEndY == null) return;
    const distance = touchStartY - touchEndY;
    if (distance > minSwipeDistance) {
      revealCapabilities();
    }
  };

  const displayCards = useMemo(() => capabilities, []);

  return (
    <div
      className={styles['root']}
      onTouchStart={onTouchStart}
      onTouchMove={onTouchMove}
      onTouchEnd={onTouchEnd}
    >
      <section className={styles['hero']}>
        <div className={styles['ambient']} />
        <div className={styles['heroContent']}>
          <div className={styles['brandOrb']} aria-hidden="true">
            <div className={styles['brandLogo']}>
              <span className={styles['cross']} />
            </div>
          </div>
          <h1 className={styles['title']}>PharmaIntel</h1>
          <p className={styles['tagline']}>Smarter Healthcare Decisions, Powered by AI.</p>
          <p className={styles['description']}>
            A premium medicine intelligence companion for safer prescribing, faster review, and
            trusted learning.
          </p>
          <div className={styles['actions']}>
            <NeoButton size="lg" onClick={() => navigate('/signup')}>
              Get Started
            </NeoButton>
            <NeoButton size="lg" variant="secondary" onClick={() => navigate('/login')}>
              Already have an account?
            </NeoButton>
          </div>
          <button className={styles['swipeHint']} type="button" onClick={revealCapabilities}>
            Swipe up to see what this app can do
          </button>
        </div>
      </section>

      <section ref={infoRef} className={styles['capabilitySection']}>
        <header className={styles['sectionHeader']}>
          <span className={styles['sectionEyebrow']}>What this app can do</span>
          <h2>Built for modern pharmacy and clinical intelligence</h2>
        </header>
        <div className={styles['grid']}>
          {displayCards.map((item) => (
            <GlassCard key={item.title} className={styles['card']} padding="lg" interactive={true}>
              <div className={styles['icon']} aria-hidden="true">
                {item.icon}
              </div>
              <h3>{item.title}</h3>
              <p>{item.description}</p>
            </GlassCard>
          ))}
        </div>
      </section>
    </div>
  );
};

export default memo(LandingPage);

