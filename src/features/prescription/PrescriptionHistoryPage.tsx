import React, { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useAuth } from '../auth/useAuth';
import { getPrescriptionHistoryByUser } from '../../db/PrescriptionModel.js';
import PrescriptionHistory from './PrescriptionHistory.jsx';
import { logger } from '../../utils/logger';

interface PrescriptionRecord {
  id: string;
  userId: string;
  uploadedAt: string;
  sourceType: string;
  mappedMedicines: Array<{ displayName: string }>;
  analysis?: Record<string, unknown>;
}

const PrescriptionHistoryPage: React.FC = () => {
  const { t } = useTranslation();
  const { user } = useAuth();
  const [prescriptions, setPrescriptions] = useState<PrescriptionRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const loadPrescriptionHistory = async () => {
      try {
        setLoading(true);
        setError(null);

        if (!user?.id) {
          setError('User not authenticated');
          return;
        }

        const history = getPrescriptionHistoryByUser(user.id);
        setPrescriptions(history);
      } catch (err) {
        logger.error('Failed to load prescription history', { error: err });
        setError('Failed to load prescription history');
      } finally {
        setLoading(false);
      }
    };

    void loadPrescriptionHistory();
  }, [user?.id]);

  return (
    <div className="prescription-history-page">
      <div className="prescription-history-page__container">
        <div className="prescription-history-page__header">
          <h1 className="prescription-history-page__title">
            {t('prescription.history.title') || 'Prescription History'}
          </h1>
          <p className="prescription-history-page__subtitle">
            {t('prescription.history.subtitle') || 'View and manage your uploaded prescriptions'}
          </p>
        </div>

        <div className="prescription-history-page__content">
          {loading ? (
            <div className="prescription-history-page__loading">
              <p>{t('common.loading')}...</p>
            </div>
          ) : error ? (
            <div className="prescription-history-page__error">
              <p>{error}</p>
            </div>
          ) : prescriptions.length === 0 ? (
            <div className="prescription-history-page__empty">
              <p>{t('prescription.history.empty') || 'No prescriptions uploaded yet'}</p>
            </div>
          ) : (
            <PrescriptionHistory history={prescriptions} />
          )}
        </div>
      </div>
    </div>
  );
};

export default PrescriptionHistoryPage;
