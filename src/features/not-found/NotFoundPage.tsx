import React from 'react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import PageWrapper from '../../shared/PageWrapper';
import { GlassCard } from '../../ui-kit';
import { useAuth } from '../auth/useAuth';
import styles from './NotFoundPage.module.css';

const NotFoundPage: React.FC = () => {
  const { t } = useTranslation();
  const { isAuthenticated } = useAuth();

  return (
    <PageWrapper fullWidth>
      <section className={styles['page']}>
        <GlassCard
          className={styles['card']}
          depth="floating"
          glow={true}
          padding="lg"
          tone="accent"
        >
          <span className={styles['code']}>404</span>
          <span className={styles['eyebrow']}>Navigation fallback</span>
          <h1 className={styles['title']}>{t('notFound.title')}</h1>
          <p className={styles['description']}>{t('notFound.description')}</p>

          <div className={styles['signalRow']}>
            <span className={styles['signal']}>Clean recovery path</span>
            <span className={styles['signal']}>Trusted clinical workspace</span>
          </div>

          <div className={styles['actions']}>
            <Link className={styles['primaryAction']} to="/">
              Go to home
            </Link>
            <Link className={styles['secondaryAction']} to={isAuthenticated ? '/search' : '/login'}>
              {isAuthenticated ? 'Open medicine search' : 'Sign in'}
            </Link>
          </div>
        </GlassCard>
      </section>
    </PageWrapper>
  );
};

export default NotFoundPage;
