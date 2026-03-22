import React, { useEffect, useMemo, useRef, useState } from 'react';
import { NavLink, Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useNetworkStatus } from '../features/utils/useNetworkStatus';
import { useAuth } from '../features/auth/useAuth';
import { DarkModeToggle } from './DarkModeToggle';
import { logger } from '../utils/logger';
import Logo from '../components/Logo.jsx';
import { ALL_LANGUAGES } from '../i18n/i18n';
import { preferencesAPI, type LanguageCode } from '../features/user-preferences/preferencesService';
import { useLanguageContext } from '../features/language/LanguageContext';

const NAV_LINKS = [
  { to: '/dashboard', key: 'home.title' },
  { to: '/medicines', key: 'medicines.title' },
  { to: '/prescription/upload', key: 'Prescription AI' },
  { to: '/product-scanner', key: 'Product Scanner' },
  { to: '/comparisons', key: 'comparison.title' },
  { to: '/analytics', key: 'analytics.title' },
  { to: '/articles', key: 'Health Articles' },
];

function Header() {
  const { t, i18n } = useTranslation();
  const { setLanguage } = useLanguageContext();
  const { user, isAuthenticated, logout, loading } = useAuth();
  const [menuOpen, setMenuOpen] = useState(false);
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);
  const [enabledLanguages, setEnabledLanguages] = useState<LanguageCode[]>(['en', 'hi']);
  const profileShellRef = useRef<HTMLDivElement | null>(null);
  const profileMenuRef = useRef<HTMLDivElement | null>(null);
  const profileTriggerRef = useRef<HTMLButtonElement | null>(null);
  const isOnline = useNetworkStatus();

  const language = i18n.language;
  const profileLabel = user?.name || user?.email?.split('@')[0] || 'User';
  const canManagePasskeys = typeof window !== 'undefined' && 'PublicKeyCredential' in window;

  // Load user language preferences
  useEffect(() => {
    const loadLanguagePreferences = async () => {
      if (!user?.id) {
        // Not authenticated, use default enabled languages
        setEnabledLanguages(['en', 'hi']);
        return;
      }

      try {
        const prefs = await preferencesAPI.getPreferences(user.id);
        if (prefs.enabledLanguages && prefs.enabledLanguages.length > 0) {
          setEnabledLanguages(prefs.enabledLanguages);
        }
      } catch (err) {
        logger.error('Failed to load language preferences', { error: err });
        // Fall back to defaults on error
        setEnabledLanguages(['en', 'hi']);
      }
    };

    void loadLanguagePreferences();
  }, [user?.id]);

  const handleLanguageChange = (event: React.ChangeEvent<HTMLSelectElement>) => {
    const lng = event.target.value as LanguageCode;
    void setLanguage(lng);
    setMenuOpen(false);
  };

  const getUserInitials = (name?: string): string => {
    if (!name) return '?';
    return name
      .split(' ')
      .map((part) => part[0])
      .join('')
      .toUpperCase()
      .slice(0, 2);
  };

  const handleLogout = async () => {
    try {
      await logout();
      setProfileMenuOpen(false);
    } catch (err) {
      logger.error('Logout error:', { error: err });
    }
  };

  const getProfileMenuItems = () => {
    if (!profileMenuRef.current) return [];
    return Array.from(profileMenuRef.current.querySelectorAll<HTMLElement>('[role="menuitem"]'));
  };

  const focusProfileItem = (targetIndex: number) => {
    const items = getProfileMenuItems();
    if (items.length === 0) return;
    const safeIndex = Math.max(0, Math.min(targetIndex, items.length - 1));
    items[safeIndex]?.focus();
  };

  const toggleProfileMenu = () => {
    setProfileMenuOpen((open) => !open);
  };

  const openProfileMenuAndFocus = (position: 'first' | 'last') => {
    setProfileMenuOpen(true);
    window.requestAnimationFrame(() => {
      const items = getProfileMenuItems();
      if (items.length === 0) return;
      const index = position === 'last' ? items.length - 1 : 0;
      items[index]?.focus();
    });
  };

  const handleProfileTriggerKeyDown = (event: React.KeyboardEvent<HTMLButtonElement>) => {
    if (event.key === 'ArrowDown') {
      event.preventDefault();
      openProfileMenuAndFocus('first');
      return;
    }

    if (event.key === 'ArrowUp') {
      event.preventDefault();
      openProfileMenuAndFocus('last');
      return;
    }

    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      toggleProfileMenu();
    }
  };

  const handleProfileMenuKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    const items = getProfileMenuItems();
    if (items.length === 0) return;

    const activeIndex = items.findIndex((item) => item === document.activeElement);

    if (event.key === 'Escape') {
      event.preventDefault();
      setProfileMenuOpen(false);
      profileTriggerRef.current?.focus();
      return;
    }

    if (event.key === 'Home') {
      event.preventDefault();
      focusProfileItem(0);
      return;
    }

    if (event.key === 'End') {
      event.preventDefault();
      focusProfileItem(items.length - 1);
      return;
    }

    if (event.key === 'ArrowDown') {
      event.preventDefault();
      const nextIndex = activeIndex < 0 ? 0 : (activeIndex + 1) % items.length;
      focusProfileItem(nextIndex);
      return;
    }

    if (event.key === 'ArrowUp') {
      event.preventDefault();
      const prevIndex = activeIndex < 0 ? items.length - 1 : (activeIndex - 1 + items.length) % items.length;
      focusProfileItem(prevIndex);
    }
  };

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (menuOpen) setMenuOpen(false);
        if (profileMenuOpen) setProfileMenuOpen(false);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [menuOpen, profileMenuOpen]);

  useEffect(() => {
    if (!profileMenuOpen) return;

    const handlePointerDownOutside = (event: MouseEvent | TouchEvent) => {
      const target = event.target as Node | null;
      if (!target) return;

      const shell = profileShellRef.current;
      if (shell && !shell.contains(target)) {
        setProfileMenuOpen(false);
      }
    };

    document.addEventListener('mousedown', handlePointerDownOutside);
    document.addEventListener('touchstart', handlePointerDownOutside, { passive: true });

    return () => {
      document.removeEventListener('mousedown', handlePointerDownOutside);
      document.removeEventListener('touchstart', handlePointerDownOutside);
    };
  }, [profileMenuOpen]);

  const navItems = useMemo(
    () =>
      NAV_LINKS.map((link) => ({
        ...link,
        label: link.key.includes('.') ? t(link.key) : link.key,
      })),
    [t]
  );

  // Memoize available languages (only those enabled by user)
  const availableLanguagesForDropdown = useMemo(() => {
    return ALL_LANGUAGES.filter(lang => enabledLanguages.includes(lang.code));
  }, [enabledLanguages]);

  return (
    <header className="app-header">
      <div className="app-header__top">
        <Link
          to={isAuthenticated ? '/dashboard' : '/landing'}
          className="app-header__brand"
          onClick={() => setMenuOpen(false)}
          aria-label="AushadhiAI home"
        >
          <Logo size="md" alt={t('header.title')} />
        </Link>

        <div className="app-header__utilities">
          <label className="app-header__lang">
            <span>{t('header.languageLabel')}:</span>
            <select value={language} onChange={handleLanguageChange}>
              {availableLanguagesForDropdown.map((lang) => (
                <option key={lang.code} value={lang.code}>
                  {t(`languages.${lang.code}`, { defaultValue: lang.name })}
                </option>
              ))}
            </select>
          </label>

          {/* Premium Dark Mode Toggle */}
          <DarkModeToggle />

          {isAuthenticated && user ? (
            <div ref={profileShellRef} className="app-header__profile-shell">
              <button
                ref={profileTriggerRef}
                className="app-header__profile-trigger"
                onClick={toggleProfileMenu}
                onKeyDown={handleProfileTriggerKeyDown}
                type="button"
                aria-label={`User menu for ${user.name || user.email}`}
                aria-haspopup="menu"
                aria-controls="profile-menu"
                aria-expanded={profileMenuOpen}
              >
                <div className="app-header__avatar">
                  {user.avatar ? (
                    <img
                      src={user.avatar}
                      alt={user.name || 'User avatar'}
                      className="app-header__avatar-image"
                    />
                  ) : (
                    getUserInitials(user.name)
                  )}
                </div>
                <span className="app-header__profile-label">{profileLabel}</span>
                <span
                  className={`app-header__chevron ${
                    profileMenuOpen ? 'app-header__chevron--open' : ''
                  }`}
                  aria-hidden="true"
                />
              </button>

              {profileMenuOpen && (
                <div
                  id="profile-menu"
                  ref={profileMenuRef}
                  className="app-header__profile-menu"
                  role="menu"
                  onKeyDown={handleProfileMenuKeyDown}
                >
                  <div className="app-header__profile-summary">
                    <div className="app-header__profile-name">{user.name || 'User'}</div>
                    <div className="app-header__profile-email">{user.email}</div>
                  </div>

                  <div className="app-header__profile-divider" aria-hidden="true" />

                  <div className="app-header__profile-group">
                    <Link
                      to="/prescription/history"
                      className="app-header__profile-action"
                      role="menuitem"
                      onClick={() => setProfileMenuOpen(false)}
                    >
                      {t('prescription.history.title', { defaultValue: 'Prescription History' })}
                    </Link>
                    <Link
                      to="/account/language-preferences"
                      className="app-header__profile-action"
                      role="menuitem"
                      onClick={() => setProfileMenuOpen(false)}
                    >
                      {t('settings.languagePreferences', { defaultValue: 'Language Preferences' })}
                    </Link>
                    {canManagePasskeys && (
                      <Link
                        to="/account/passkeys"
                        className="app-header__profile-action"
                        role="menuitem"
                        onClick={() => setProfileMenuOpen(false)}
                      >
                        {t('auth.passkeyManagement.title', { defaultValue: 'Manage passkeys' })}
                      </Link>
                    )}
                  </div>

                  <div className="app-header__profile-divider" aria-hidden="true" />

                  <button
                    onClick={handleLogout}
                    className="app-header__profile-action app-header__profile-action--danger"
                    type="button"
                    role="menuitem"
                  >
                    {loading
                      ? `${t('common.loading', { defaultValue: 'Loading' })}...`
                      : t('auth.profile.logout', { defaultValue: 'Logout' })}
                  </button>
                </div>
              )}
            </div>
          ) : (
            <div className="app-header__auth">
              <Link to="/login" className="app-header__auth-link app-header__auth-link--primary">
                {t('button_login')}
              </Link>
              <Link to="/signup" className="app-header__auth-link">
                {t('auth.signup.title')}
              </Link>
            </div>
          )}

          {!isOnline && (
            <div className="app-header__offline-indicator" role="status" aria-live="polite">
              <span className="app-header__offline-dot" aria-hidden="true" />
              <span>{t('header.offlineStatus')}</span>
            </div>
          )}
        </div>

        <button
          className="app-header__menu-toggle"
          type="button"
          aria-label={menuOpen ? t('header.closeMenu') : t('header.openMenu')}
          onClick={() => setMenuOpen((open) => !open)}
        >
          <span className="app-header__menu-icon" />
        </button>
      </div>

      <nav
        className={`app-header__nav ${menuOpen ? 'app-header__nav--open' : ''}`}
        aria-label="Primary"
      >
        <ul>
          {navItems.map((link) => (
            <li key={link.to}>
              <NavLink
                to={link.to}
                onClick={() => setMenuOpen(false)}
                className={({ isActive }) =>
                  isActive ? 'app-header__link app-header__link--active' : 'app-header__link'
                }
              >
                {link.label}
              </NavLink>
            </li>
          ))}
        </ul>
      </nav>
    </header>
  );
}

export default Header;
