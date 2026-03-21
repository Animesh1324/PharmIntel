import React, { useEffect, useMemo, useState } from 'react';
import { NavLink, Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useNetworkStatus } from '../features/utils/useNetworkStatus';
import { useAuth } from '../features/auth/useAuth';
import { DarkModeToggle } from './DarkModeToggle';
import { logger } from '../utils/logger';
import Logo from '../components/Logo.jsx';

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
  const { user, isAuthenticated, logout, loading } = useAuth();
  const [menuOpen, setMenuOpen] = useState(false);
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);
  const isOnline = useNetworkStatus();

  const language = i18n.language;
  const profileLabel = user?.name || user?.email?.split('@')[0] || 'User';

  const handleLanguageChange = (event: React.ChangeEvent<HTMLSelectElement>) => {
    const lng = event.target.value;
    i18n.changeLanguage(lng);
    if (typeof window !== 'undefined') {
      localStorage.setItem('pharmaintel-lang', lng);
    }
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

  const navItems = useMemo(
    () =>
      NAV_LINKS.map((link) => ({
        ...link,
        label: link.key.includes('.') ? t(link.key) : link.key,
      })),
    [t]
  );

  return (
    <header className="app-header">
      <div className="app-header__top">
        <Link
          to={isAuthenticated ? '/dashboard' : '/landing'}
          className="app-header__brand"
          onClick={() => setMenuOpen(false)}
          aria-label="PharmaIntel home"
        >
          <Logo size="md" alt={t('header.title')} />
        </Link>

        <div className="app-header__utilities">
          <label className="app-header__lang">
            <span>{t('header.languageLabel')}:</span>
            <select value={language} onChange={handleLanguageChange}>
              <option value="en">{t('header.languageEnglish')}</option>
              <option value="hi">{t('header.languageHindi')}</option>
            </select>
          </label>

          {/* Premium Dark Mode Toggle */}
          <DarkModeToggle />

          {isAuthenticated && user ? (
            <div className="app-header__profile-shell">
              <button
                className="app-header__profile-trigger"
                onClick={() => setProfileMenuOpen((open) => !open)}
                type="button"
                aria-label={`User menu for ${user.name || user.email}`}
                aria-haspopup="menu"
                aria-controls="profile-menu"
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
                <div id="profile-menu" className="app-header__profile-menu" role="menu">
                  <div className="app-header__profile-summary">
                    <div className="app-header__profile-name">{user.name || 'User'}</div>
                    <div className="app-header__profile-email">{user.email}</div>
                  </div>

                  <button
                    onClick={handleLogout}
                    className="app-header__profile-action"
                    type="button"
                    role="menuitem"
                  >
                    {loading ? `${t('common.loading')}...` : t('auth.profile.logout')}
                  </button>
                  <Link to="/account/passkeys" className="app-header__profile-action" role="menuitem">
                    Manage passkeys
                  </Link>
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
          {/* eslint-disable-next-line jsx-a11y/aria-proptypes */}
          aria-expanded={menuOpen}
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
