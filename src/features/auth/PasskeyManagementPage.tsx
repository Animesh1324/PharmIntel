import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import PageWrapper from '../../shared/PageWrapper';
import { GlassCard, NeoButton } from '../../ui-kit';
import { Modal } from '../../shared/Modal';
import { useAuth } from './useAuth';
import { passkeyLoginService, type PasskeyCredentialSummary } from './passkeyLoginService';
import styles from './AuthPage.module.css';

function formatTime(timestamp: number | null, neverLabel: string): string {
  if (!timestamp) {
    return neverLabel;
  }
  return new Date(timestamp).toLocaleString();
}

function formatTransports(transports: string[], unknownLabel: string): string {
  if (!transports.length) {
    return unknownLabel;
  }
  return transports.join(', ');
}

const PasskeyManagementPage: React.FC = () => {
  const { t } = useTranslation();
  const { user } = useAuth();
  const [credentials, setCredentials] = useState<PasskeyCredentialSummary[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [busyCredentialId, setBusyCredentialId] = useState<string | null>(null);
  const [revokeAllBusy, setRevokeAllBusy] = useState(false);
  const [showRevokeAllConfirm, setShowRevokeAllConfirm] = useState(false);

  const pageTitle = useMemo(
    () =>
      t('auth.passkeyManagement.pageTitle', {
        name: user?.name || user?.email || t('auth.passkeyManagement.fallbackAccountLabel'),
      }),
    [t, user?.email, user?.name],
  );

  useEffect(() => {
    const loadCredentials = async () => {
      setLoading(true);
      setError(null);
      try {
        const result = await passkeyLoginService.listCredentials();
        setCredentials(result);
      } catch (err) {
        const message = err instanceof Error ? err.message : t('auth.passkeyManagement.errors.load');
        setError(message);
      } finally {
        setLoading(false);
      }
    };

    void loadCredentials();
  }, [t]);

  const handleRevoke = async (credentialId: string) => {
    setBusyCredentialId(credentialId);
    setError(null);
    try {
      const updatedCredentials = await passkeyLoginService.revokeCredential(credentialId);
      setCredentials(updatedCredentials);
    } catch (err) {
      const message = err instanceof Error ? err.message : t('auth.passkeyManagement.errors.revokeOne');
      setError(message);
    } finally {
      setBusyCredentialId(null);
    }
  };

  const handleRevokeAll = async () => {
    setRevokeAllBusy(true);
    setError(null);
    try {
      const updatedCredentials = await passkeyLoginService.revokeAllCredentials();
      setCredentials(updatedCredentials);
      setShowRevokeAllConfirm(false);
    } catch (err) {
      const message = err instanceof Error ? err.message : t('auth.passkeyManagement.errors.revokeAll');
      setError(message);
    } finally {
      setRevokeAllBusy(false);
    }
  };

  return (
    <PageWrapper fullWidth>
      <div className={styles['page']}>
        <section className={styles['hero']}>
          <div className={styles['grid']}>
            <div className={styles['intro']}>
              <span className={styles['eyebrow']}>{t('auth.passkeyManagement.securityLabel')}</span>
              <h1 className={styles['title']}>{t('auth.passkeyManagement.title')}</h1>
              <p className={styles['description']}>{t('auth.passkeyManagement.description')}</p>
            </div>

            <GlassCard as="section" className={styles['formCard']} depth="floating" glow={true} padding="lg">
              <div className={styles['formHeader']}>
                <span className={styles['formEyebrow']}>{t('auth.passkeyManagement.accountSecurityLabel')}</span>
                <h2 className={styles['formTitle']}>{pageTitle}</h2>
              </div>

              {error ? (
                <div className={styles['error']} role="alert">
                  {error}
                </div>
              ) : null}

              {loading ? (
                <div className={styles['helperList']}>
                  <div className={styles['helperItem']}>
                    <span className={styles['helperDot']} aria-hidden="true" />
                    <span>{t('auth.passkeyManagement.loading')}</span>
                  </div>
                </div>
              ) : null}

              {!loading && credentials.length === 0 ? (
                <div className={styles['helperList']}>
                  <div className={styles['helperItem']}>
                    <span className={styles['helperDot']} aria-hidden="true" />
                    <span>{t('auth.passkeyManagement.empty')}</span>
                  </div>
                </div>
              ) : null}

              {!loading && credentials.length > 0 ? (
                <div className={styles['helperList']}>
                  <NeoButton
                    type="button"
                    variant="secondary"
                    size="md"
                    disabled={revokeAllBusy || !!busyCredentialId}
                    loading={revokeAllBusy}
                    onClick={() => setShowRevokeAllConfirm(true)}
                  >
                    {t('auth.passkeyManagement.revokeAll')}
                  </NeoButton>
                  {credentials.map((credential) => (
                    <div key={credential.id} className={styles['benefitCard']}>
                      <span className={styles['benefitLabel']}>{t('auth.passkeyManagement.credentialLabel')}</span>
                      <div className={styles['benefitText']}>
                        <strong>{t('auth.passkeyManagement.idLabel')}:</strong> {credential.id}
                      </div>
                      <div className={styles['benefitText']}>
                        <strong>{t('auth.passkeyManagement.transportLabel')}:</strong>{' '}
                        {formatTransports(
                          credential.transports,
                          t('auth.passkeyManagement.unknownTransport'),
                        )}
                      </div>
                      <div className={styles['benefitText']}>
                        <strong>{t('auth.passkeyManagement.createdLabel')}:</strong>{' '}
                        {formatTime(credential.createdAt, t('auth.passkeyManagement.neverUsed'))}
                      </div>
                      <div className={styles['benefitText']}>
                        <strong>{t('auth.passkeyManagement.lastUsedLabel')}:</strong>{' '}
                        {formatTime(credential.lastUsedAt, t('auth.passkeyManagement.neverUsed'))}
                      </div>
                      <NeoButton
                        type="button"
                        variant="secondary"
                        size="md"
                        disabled={busyCredentialId === credential.id || revokeAllBusy}
                        loading={busyCredentialId === credential.id}
                        onClick={() => handleRevoke(credential.id)}
                      >
                        {t('auth.passkeyManagement.revokeOne')}
                      </NeoButton>
                    </div>
                  ))}
                </div>
              ) : null}

              <div className={styles['footer']}>
                <Link className={styles['textLink']} to="/login">
                  {t('auth.passkeyManagement.backToLogin')}
                </Link>
              </div>
            </GlassCard>
          </div>
        </section>
      </div>
      <Modal
        isOpen={showRevokeAllConfirm}
        onClose={() => {
          if (!revokeAllBusy) {
            setShowRevokeAllConfirm(false);
          }
        }}
        title={t('auth.passkeyManagement.revokeAllConfirmTitle')}
        description={t('auth.passkeyManagement.revokeAllConfirmDescription')}
        size="sm"
        isDismissible={!revokeAllBusy}
        footer={
          <>
            <NeoButton
              type="button"
              variant="secondary"
              size="md"
              disabled={revokeAllBusy}
              onClick={() => setShowRevokeAllConfirm(false)}
            >
              {t('auth.passkeyManagement.cancel')}
            </NeoButton>
            <NeoButton
              type="button"
              variant="primary"
              size="md"
              loading={revokeAllBusy}
              disabled={revokeAllBusy}
              onClick={handleRevokeAll}
            >
              {t('auth.passkeyManagement.revokeAllConfirmAction')}
            </NeoButton>
          </>
        }
      />
    </PageWrapper>
  );
};

export default PasskeyManagementPage;
