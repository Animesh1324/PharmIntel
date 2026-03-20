import React, { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import styles from './SplashScreen.module.css';

const SPLASH_KEY = 'pharmaintel_splash_seen_v1';

const SplashScreen: React.FC = () => {
  const navigate = useNavigate();

  useEffect(() => {
    const seen = localStorage.getItem(SPLASH_KEY) === '1';
    const timeout = window.setTimeout(
      () => {
        localStorage.setItem(SPLASH_KEY, '1');
        navigate('/landing', { replace: true, state: { fromSplash: !seen } });
      },
      seen ? 500 : 2600
    );

    return () => window.clearTimeout(timeout);
  }, [navigate]);

  return (
    <section className={styles['root']} aria-label="PharmaIntel Splash Screen">
      <div className={styles['ambientGlow']} />
      <div className={styles['logoShell']}>
        <div className={styles['logo']} aria-hidden="true">
          <span className={styles['pill']} />
          <span className={styles['cross']} />
        </div>
        <h1 className={styles['title']}>PharmaIntel</h1>
        <p className={styles['subtitle']}>Your Personal Health &amp; Medicine Companion</p>
      </div>
    </section>
  );
};

export default SplashScreen;

