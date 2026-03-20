import React, { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import EmptyState from '../../shared/EmptyState';
import LoadingPlaceholder from '../../shared/LoadingPlaceholder';
import PageWrapper from '../../shared/PageWrapper';
import styles from './MedicinesPage.module.css';

interface Medicine {
  id: number;
  name: string;
}

const MedicinesPage: React.FC = () => {
  const { t } = useTranslation();
  const [data, setData] = useState<Medicine[] | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      if (Math.random() > 0.5) {
        setData([
          { id: 1, name: 'Paracetamol' },
          { id: 2, name: 'Ibuprofen' },
        ]);
      } else {
        setError(new Error('Failed to fetch data'));
      }
      setLoading(false);
    }, 1000);

    return () => {
      window.clearTimeout(timer);
    };
  }, []);

  if (loading) {
    return (
      <PageWrapper fullWidth>
        <LoadingPlaceholder />
      </PageWrapper>
    );
  }

  if (error) {
    return (
      <PageWrapper fullWidth>
        <EmptyState message={t('emptyState.errorLoadingData')} />
      </PageWrapper>
    );
  }

  return (
    <PageWrapper fullWidth>
      <div className={styles['page']}>
        <section className={styles['hero']}>
          <span className={styles['eyebrow']}>Medicine Library</span>
          <h2 className={styles['title']}>{t('medicines.title')}</h2>
          <p className={styles['description']}>
            Browse the medicine catalog in a calmer, clinical layout with clearer spacing and a
            more premium visual rhythm.
          </p>
        </section>

        {data && data.length > 0 ? (
          <ul className={styles['list']}>
            {data.map((medicine) => (
              <li key={medicine.id} className={styles['item']}>
                <span className={styles['itemName']}>{medicine.name}</span>
                <span className={styles['itemMeta']}>Medicine #{medicine.id}</span>
              </li>
            ))}
          </ul>
        ) : (
          <EmptyState message={t('medicineSearch.empty.noResults')} />
        )}
      </div>
    </PageWrapper>
  );
};

export default MedicinesPage;
