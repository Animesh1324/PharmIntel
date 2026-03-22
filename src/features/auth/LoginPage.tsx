import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Link, useNavigate } from 'react-router-dom';
import PageWrapper from '../../shared/PageWrapper';
import { GlassCard, NeoButton } from '../../ui-kit';
import { useAuth } from './useAuth';
import { GoogleSignInButton } from './GoogleSignInButton';
import styles from './AuthPage.module.css';
import { logger } from '../../utils/logger';

const trustBadges = ['Encrypted access', 'Session persistence', 'Medical-grade privacy'];
const trustPanels = [
  {
    label: 'Access',
    title: 'Secure clinical workspace',
    text: 'Resume your dashboard with protected access, calm hierarchy, and trusted healthcare cues.',
    meta: 'WHO-style trust indicators',
  },
  {
    label: 'Signal quality',
    title: 'Fast path to medicine intelligence',
    text: 'Jump back into search, analytics, comparisons, and recommendations without friction.',
    meta: 'Optimized for daily review',
  },
] as const;

let passkeyServicePromise: Promise<typeof import('./passkeyLoginService')> | null = null;
const loadPasskeyService = async () => {
  if (!passkeyServicePromise) {
    passkeyServicePromise = import('./passkeyLoginService');
  }

  return passkeyServicePromise;
};

const LoginPage: React.FC = () => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { login, loginWithPasskey, isAuthenticated, error: authError } = useAuth();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [passkeyLoading, setPasskeyLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [rememberForPasskey, setRememberForPasskey] = useState(true);
  const [passkeyAvailable, setPasskeyAvailable] = useState(false);
  const [progress, setProgress] = useState(0);
  const progressClass = useMemo(
    () =>
      progress >= 100
        ? styles['progressValue100']
        : progress >= 74
          ? styles['progressValue74']
          : progress >= 42
            ? styles['progressValue42']
            : progress >= 14
              ? styles['progressValue14']
              : styles['progressValue0'],
    [progress]
  );

  useEffect(() => {
    if (isAuthenticated) {
      navigate('/dashboard');
    }
  }, [isAuthenticated, navigate]);

  useEffect(() => {
    loadPasskeyService()
      .then(({ passkeyLoginService }) => {
        setPasskeyAvailable(passkeyLoginService.isSupported() && passkeyLoginService.isEnabledForDevice());
      })
      .catch((err) => {
        logger.error('Failed to load passkey service:', { err });
      });
  }, []);

  const handleSubmit = useCallback(async (event: React.FormEvent) => {
    event.preventDefault();
    setError(null);

    if (!email.trim()) {
      setError(t('auth.errors.emailRequired'));
      return;
    }

    if (!password.trim()) {
      setError(t('auth.errors.passwordRequired'));
      return;
    }

    setLoading(true);
    setProgress(14);
    try {
      setProgress(42);
      await login(email, password);
      setProgress(74);

      const { passkeyLoginService } = await loadPasskeyService();
      if (rememberForPasskey) {
        try {
          await passkeyLoginService.registerForDevice(email);
          setPasskeyAvailable(true);
        } catch (passkeyError) {
          logger.error('Failed to enable passkey login:', { passkeyError });
        }
      } else {
        await passkeyLoginService.disableForDevice();
        setPasskeyAvailable(false);
      }

    } catch (err: unknown) {
      const errorMessage = err instanceof Error ? err.message : t('auth.errors.loginFailed');
      setError(errorMessage);
      logger.error('Login error:', { err });
    } finally {
      setProgress(100);
      window.setTimeout(() => setProgress(0), 300);
      setLoading(false);
    }
  }, [email, login, rememberForPasskey, password, t]);

  const handlePasskeyLogin = useCallback(async () => {
    setError(null);
    setPasskeyLoading(true);

    try {
      const { passkeyLoginService } = await loadPasskeyService();
      const authResult = await passkeyLoginService.authenticateForDevice();

      if (!authResult) {
        setError(t('auth.passkey.notSetup'));
        return;
      }

      await loginWithPasskey(authResult.user);
    } catch (err: unknown) {
      const errorMessage = err instanceof Error ? err.message : t('auth.errors.loginFailed');
      setError(errorMessage);
      logger.error('Passkey login error:', { err });
    } finally {
      setPasskeyLoading(false);
    }
  }, [loginWithPasskey, t]);

  const errorMessage = error || authError?.message || null;
  const togglePasswordVisibility = useCallback(() => {
    setShowPassword((current) => !current);
  }, []);

  const onRememberPasskeyChange = useCallback((event: React.ChangeEvent<HTMLInputElement>) => {
    setRememberForPasskey(event.target.checked);
  }, []);

  return (
    <PageWrapper fullWidth>
      <div className={styles['page']}>
        <section className={styles['hero']}>
          <div className={styles['grid']}>
            <div className={styles['intro']}>
              <span className={styles['eyebrow']}>Secure access</span>
              <h1 className={styles['title']}>Welcome back to your medicine intelligence workspace.</h1>
              <p className={styles['description']}>
                Review healthcare signals, compare therapies, and continue your clinical workflow
                in a calm, premium environment tuned for trust and clarity.
              </p>
              <div className={styles['badgeRow']} aria-label="Trust indicators">
                {trustBadges.map((badge) => (
                  <span key={badge} className={styles['badge']}>
                    {badge}
                  </span>
                ))}
              </div>
              <div className={styles['benefitGrid']}>
                {trustPanels.map((panel) => (
                  <div key={panel.title} className={styles['benefitCard']}>
                    <span className={styles['benefitLabel']}>{panel.label}</span>
                    <h2 className={styles['benefitTitle']}>{panel.title}</h2>
                    <p className={styles['benefitText']}>{panel.text}</p>
                    <span className={styles['benefitMeta']}>{panel.meta}</span>
                  </div>
                ))}
              </div>
            </div>

            <GlassCard
              as="section"
              className={styles['formCard']}
              depth="floating"
              glow={true}
              padding="lg"
            >
              <div className={styles['formHeader']}>
                <span className={styles['formEyebrow']}>{t('auth.login.title')}</span>
                <h2 className={styles['formTitle']}>Sign in with confidence.</h2>
                <p className={styles['formCopy']}>
                  Access your secure AushadhiAI dashboard and continue reviewing trusted medicine
                  insights.
                </p>
                <div className={styles['heroIllustration']} aria-hidden="true">
                  <span />
                  <span />
                  <span />
                </div>
                <div
                  className={styles['progressTrack']}
                  role="progressbar"
                  aria-label="Login progress"
                  aria-valuetext={`${Number(progress)}%`}
                >
                  <span className={`${styles['progressValue']} ${progressClass}`} />
                </div>
              </div>

              {errorMessage ? (
                <div className={styles['error']} role="alert">
                  {errorMessage}
                </div>
              ) : null}

              <div aria-live="polite">
                <GoogleSignInButton disabled={loading || passkeyLoading} />
              </div>

              <div className={styles['authDivider']}>
                <div className={styles['authDividerLine']}>
                  <span className={styles['authDividerText']}>or</span>
                </div>
              </div>

              <form className={styles['form']} onSubmit={handleSubmit}>
                <div className={styles['field']}>
                  <label className={styles['label']} htmlFor="email">
                    {t('auth.email')}
                  </label>
                  <input
                    id="email"
                    className={styles['input']}
                    type="email"
                    value={email}
                    onChange={(event) => setEmail(event.target.value)}
                    placeholder={t('auth.emailPlaceholder')}
                    autoComplete="email"
                    disabled={loading}
                    required
                  />
                </div>

                <div className={styles['field']}>
                  <label className={styles['label']} htmlFor="password">
                    {t('auth.password')}
                  </label>
                  <div className={styles['inputWrap']}>
                    <input
                      id="password"
                      className={`${styles['input']} ${styles['inputWithToggle']}`}
                      type={showPassword ? 'text' : 'password'}
                      value={password}
                      onChange={(event) => setPassword(event.target.value)}
                      placeholder={t('auth.passwordPlaceholder')}
                      autoComplete="current-password"
                      disabled={loading}
                      required
                    />
                    <button
                      type="button"
                      className={styles['toggleButton']}
                      onClick={togglePasswordVisibility}
                      aria-label={showPassword ? t('auth.hidePassword') : t('auth.showPassword')}
                      disabled={loading}
                    >
                      {showPassword ? 'Hide' : 'Show'}
                    </button>
                  </div>
                </div>

                <NeoButton
                  className={styles['submit']}
                  disabled={loading || passkeyLoading}
                  fullWidth={true}
                  loading={loading}
                  size="lg"
                  type="submit"
                  variant="primary"
                >
                  {loading ? t('auth.login.signingIn') : t('auth.login.signIn')}
                </NeoButton>

                <label className={styles['checkboxRow']} htmlFor="remember-passkey">
                  <input
                    id="remember-passkey"
                    className={styles['checkbox']}
                    type="checkbox"
                    checked={rememberForPasskey}
                    onChange={onRememberPasskeyChange}
                    disabled={loading || passkeyLoading}
                  />
                  <span>{t('auth.passkey.enableAfterLogin')}</span>
                </label>

                {passkeyAvailable ? (
                  <NeoButton
                    className={styles['faceIdButton']}
                    disabled={loading || passkeyLoading}
                    fullWidth={true}
                    loading={passkeyLoading}
                    size="lg"
                    type="button"
                    variant="secondary"
                    onClick={handlePasskeyLogin}
                  >
                    {passkeyLoading ? t('auth.passkey.checkingPasskey') : t('auth.passkey.usePasskey')}
                  </NeoButton>
                ) : null}
              </form>

              <div className={styles['footer']}>
                <span>{t('auth.login.noAccount')}</span>
                <Link className={styles['textLink']} to="/signup">
                  {t('auth.login.signUp')}
                </Link>
              </div>
            </GlassCard>
          </div>
        </section>
      </div>
    </PageWrapper>
  );
};

export default LoginPage;
