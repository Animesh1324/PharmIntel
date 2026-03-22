import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Link, useNavigate } from 'react-router-dom';
import PageWrapper from '../../shared/PageWrapper';
import { GlassCard, NeoButton } from '../../ui-kit';
import { useAuth } from './useAuth';
import { GoogleSignInButton } from './GoogleSignInButton';
import styles from './AuthPage.module.css';
import { logger } from '../../utils/logger';

const trustBadges = [
  'Protected by Firebase auth',
  'Private user profile',
  'Adaptive light and dark mode',
] as const;

const trustPanels = [
  {
    label: 'Onboarding',
    title: 'Set up your workspace in minutes',
    text: 'Create an account once and keep your medicine comparisons, analytics, and saved flows in one calm environment.',
    meta: 'Structured for daily teams',
  },
  {
    label: 'Trust',
    title: 'Clear signals from first login',
    text: 'The interface uses premium spacing, readable hierarchy, and familiar clinical blue cues for fast orientation.',
    meta: 'Accessibility-first defaults',
  },
] as const;

const SignupPage: React.FC = () => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { signup, isAuthenticated, loading: authLoading, error: authError } = useAuth();

  const [displayName, setDisplayName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  useEffect(() => {
    if (isAuthenticated) {
      navigate('/dashboard');
    }
  }, [isAuthenticated, navigate]);

  const handleSubmit = useCallback(async (event: React.FormEvent) => {
    event.preventDefault();
    setError(null);

    if (!displayName.trim()) {
      setError(t('auth.errors.displayNameRequired'));
      return;
    }

    if (!email.trim()) {
      setError(t('auth.errors.emailRequired'));
      return;
    }

    if (!password.trim()) {
      setError(t('auth.errors.passwordRequired'));
      return;
    }

    if (!confirmPassword.trim()) {
      setError(t('auth.errors.confirmPasswordRequired'));
      return;
    }

    if (password !== confirmPassword) {
      setError(t('auth.errors.passwordMismatch'));
      return;
    }

    if (password.length < 6) {
      setError(t('auth.errors.weakPassword'));
      return;
    }

    setLoading(true);
    try {
      await signup(email, password, displayName);
      navigate('/dashboard');
    } catch (err: unknown) {
      const errorMessage = err instanceof Error ? err.message : t('auth.errors.signupFailed');
      setError(errorMessage);
      logger.error('Signup error:', { err });
    } finally {
      setLoading(false);
    }
  }, [confirmPassword, displayName, email, navigate, password, signup, t]);

  const errorMessage = error || authError?.message || null;
  const passwordsMatch = useMemo(
    () => password === confirmPassword && password.length > 0,
    [confirmPassword, password]
  );
  const passwordMeetsLength = useMemo(() => password.length >= 6, [password.length]);
  const confirmStateClass = useMemo(
    () =>
      confirmPassword.length > 0
        ? passwordsMatch
          ? styles['inputValid']
          : styles['inputInvalid']
        : '',
    [confirmPassword.length, passwordsMatch]
  );
  const passwordStatus = useMemo(
    () => [
      {
        label: t('auth.errors.weakPassword'),
        stateClass: passwordMeetsLength ? styles['helperItemValid'] : styles['helperItemInvalid'],
      },
      {
        label:
          confirmPassword.length > 0
            ? passwordsMatch
              ? 'Passwords match'
              : t('auth.errors.passwordMismatch')
            : 'Confirm your password to validate the account setup.',
        stateClass:
          confirmPassword.length === 0
            ? ''
            : passwordsMatch
              ? styles['helperItemValid']
              : styles['helperItemInvalid'],
      },
    ],
    [confirmPassword.length, passwordMeetsLength, passwordsMatch, t]
  );

  const togglePasswordVisibility = useCallback(() => {
    setShowPassword((current) => !current);
  }, []);

  const toggleConfirmPasswordVisibility = useCallback(() => {
    setShowConfirmPassword((current) => !current);
  }, []);

  return (
    <PageWrapper fullWidth>
      <div className={styles['page']}>
        <section className={styles['hero']}>
          <div className={styles['grid']}>
            <div className={styles['intro']}>
              <span className={styles['eyebrow']}>Create account</span>
              <h1 className={styles['title']}>Build your AushadhiAI workspace with confidence.</h1>
              <p className={styles['description']}>
                Join a refined clinical dashboard experience with clean typography, secure onboarding,
                and consistent medical trust cues across every workflow.
              </p>
              <div className={styles['badgeRow']} aria-label="Account benefits">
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
              tone="accent"
            >
              <div className={styles['formHeader']}>
                <span className={styles['formEyebrow']}>{t('auth.signup.title')}</span>
                <h2 className={styles['formTitle']}>Create a secure account.</h2>
                <p className={styles['formCopy']}>
                  Set up your profile once and continue into analytics, comparison workflows, and
                  AI-assisted discovery.
                </p>
                <div className={styles['heroIllustration']} aria-hidden="true">
                  <span />
                  <span />
                  <span />
                </div>
              </div>

              {errorMessage ? (
                <div className={styles['error']} role="alert">
                  {errorMessage}
                </div>
              ) : null}

              <GoogleSignInButton disabled={loading || authLoading} />

              <div className={styles['authDivider']}>
                <div className={styles['authDividerLine']}>
                  <span className={styles['authDividerText']}>or</span>
                </div>
              </div>

              <form className={styles['form']} onSubmit={handleSubmit}>
                <div className={styles['field']}>
                  <label className={styles['label']} htmlFor="displayName">
                    {t('auth.displayName')}
                  </label>
                  <input
                    id="displayName"
                    className={styles['input']}
                    type="text"
                    value={displayName}
                    onChange={(event) => setDisplayName(event.target.value)}
                    placeholder={t('auth.displayNamePlaceholder')}
                    autoComplete="name"
                    disabled={loading || authLoading}
                    required
                  />
                </div>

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
                    disabled={loading || authLoading}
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
                      autoComplete="new-password"
                      aria-describedby="signup-password-status"
                      disabled={loading || authLoading}
                      required
                    />
                    <button
                      type="button"
                      className={styles['toggleButton']}
                      onClick={togglePasswordVisibility}
                      aria-label={showPassword ? t('auth.hidePassword') : t('auth.showPassword')}
                      disabled={loading || authLoading}
                    >
                      {showPassword ? 'Hide' : 'Show'}
                    </button>
                  </div>
                </div>

                <div className={styles['field']}>
                  <label className={styles['label']} htmlFor="confirmPassword">
                    {t('auth.confirmPassword')}
                  </label>
                  <div className={styles['inputWrap']}>
                    <input
                      id="confirmPassword"
                      className={`${styles['input']} ${styles['inputWithToggle']} ${confirmStateClass}`.trim()}
                      type={showConfirmPassword ? 'text' : 'password'}
                      value={confirmPassword}
                      onChange={(event) => setConfirmPassword(event.target.value)}
                      placeholder={t('auth.confirmPasswordPlaceholder')}
                      autoComplete="new-password"
                      aria-describedby="signup-password-status"
                      disabled={loading || authLoading}
                      required
                    />
                    <button
                      type="button"
                      className={styles['toggleButton']}
                      onClick={toggleConfirmPasswordVisibility}
                      aria-label={showConfirmPassword ? t('auth.hidePassword') : t('auth.showPassword')}
                      disabled={loading || authLoading}
                    >
                      {showConfirmPassword ? 'Hide' : 'Show'}
                    </button>
                  </div>
                </div>

                <div className={styles['helperList']} id="signup-password-status">
                  {passwordStatus.map((item) => (
                    <div
                      key={item.label}
                      className={`${styles['helperItem']} ${item.stateClass}`.trim()}
                    >
                      <span className={styles['helperDot']} aria-hidden="true" />
                      <span>{item.label}</span>
                    </div>
                  ))}
                </div>

                <NeoButton
                  className={styles['submit']}
                  disabled={loading || authLoading}
                  fullWidth={true}
                  loading={loading || authLoading}
                  size="lg"
                  type="submit"
                  variant="primary"
                >
                  {loading || authLoading ? t('auth.signup.creatingAccount') : t('auth.signup.createAccount')}
                </NeoButton>
              </form>

              <div className={styles['footer']}>
                <span>{t('auth.signup.haveAccount')}</span>
                <Link className={styles['textLink']} to="/login">
                  {t('auth.signup.signIn')}
                </Link>
              </div>
            </GlassCard>
          </div>
        </section>
      </div>
    </PageWrapper>
  );
};

export default SignupPage;
