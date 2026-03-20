import React, { useEffect, useMemo, useState } from 'react';
import { NavLink, Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useNetworkStatus } from '../features/utils/useNetworkStatus';
import { useTheme } from '../features/hooks/useTheme';
import { useAuth } from '../features/auth/useAuth';

const NAV_LINKS = [
  { to: '/', key: 'home.title' },
  { to: '/medicines', key: 'medicines.title' },
  { to: '/comparisons', key: 'comparison.title' },
  { to: '/analytics', key: 'analytics.title' },
];

function Header() {
  const { t, i18n } = useTranslation();
  const { theme, toggleTheme } = useTheme();
  const { user, isAuthenticated, logout, loading } = useAuth();
  const [menuOpen, setMenuOpen] = useState(false);
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);
  const isOnline = useNetworkStatus();

  const language = i18n.language;
  const currentThemeLabel = theme === 'light' ? 'Light' : 'Dark';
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
      console.error('Logout error:', err);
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
        label: t(link.key),
      })),
    [t]
  );

  return (
    <header className="app-header">
      <div className="app-header__top">
        <span className="app-header__title">{t('header.title')}</span>

        <div className="app-header__utilities">
          <label className="app-header__lang">
            <span>{t('header.languageLabel')}:</span>
            <select value={language} onChange={handleLanguageChange}>
              <option value="en">{t('header.languageEnglish')}</option>
              <option value="hi">{t('header.languageHindi')}</option>
            </select>
          </label>

          <button
            className={`app-header__utility-button app-header__theme-button app-header__theme-button--${theme}`}
            onClick={toggleTheme}
            type="button"
            title={`${t('header.theme') || 'Toggle theme'}: ${theme}`}
            aria-label={`Toggle theme (current: ${theme})`}
          >
            <span className="app-header__theme-indicator" aria-hidden="true" />
            <span className="app-header__utility-label">{currentThemeLabel}</span>
          </button>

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
