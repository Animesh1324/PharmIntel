/**
 * Application Footer Component
 * Provides links to legal pages, feedback form, and app information
 */

import React from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import './Footer.css';

interface FooterProps {
  onFeedbackClick?: () => void;
}

export const Footer: React.FC<FooterProps> = ({ onFeedbackClick }) => {
  const { t } = useTranslation();
  const currentYear = new Date().getFullYear();

  return (
    <footer className="app-footer">
      <div className="footer-container">
        {/* Main Footer Content */}
        <div className="footer-content">
          {/* About Section */}
          <div className="footer-section">
            <h3 className="footer-section-title">{t('footer.about', 'About AushadhiAI')}</h3>
            <p className="footer-description">
              {t(
                'footer.aboutDescription',
                'AushadhiAI helps you make informed pharmaceutical decisions with comprehensive medicine information, comparisons, and insights.'
              )}
            </p>
          </div>

          {/* Quick Links */}
          <div className="footer-section">
            <h3 className="footer-section-title">{t('footer.quickLinks', 'Quick Links')}</h3>
            <ul className="footer-links">
              <li>
                <Link to="/dashboard">{t('home.title', 'Dashboard')}</Link>
              </li>
              <li>
                <Link to="/medicines">{t('medicines.title', 'Medicines')}</Link>
              </li>
              <li>
                <Link to="/articles">Health Articles</Link>
              </li>
              <li>
                <Link to="/analytics">{t('analytics.title', 'Analytics')}</Link>
              </li>
            </ul>
          </div>

          {/* Legal & Support */}
          <div className="footer-section">
            <h3 className="footer-section-title">{t('footer.support', 'Support & Legal')}</h3>
            <ul className="footer-links">
              <li>
                <Link to="/privacy">{t('footer.privacy', 'Privacy Policy')}</Link>
              </li>
              <li>
                <Link to="/terms">{t('footer.terms', 'Terms of Service')}</Link>
              </li>
              <li>
                <button
                  className="footer-feedback-link"
                  onClick={onFeedbackClick}
                  type="button"
                >
                  {t('footer.feedback', 'Send Feedback')}
                </button>
              </li>
            </ul>
          </div>

          {/* Contact */}
          <div className="footer-section">
            <h3 className="footer-section-title">{t('footer.contact', 'Contact')}</h3>
            <ul className="footer-links">
              <li>
                <a href="mailto:support@pharmaintel.com">
                  {t('footer.email', 'support@pharmaintel.com')}
                </a>
              </li>
              <li className="footer-version">
                {t('footer.version', 'Version')}: 1.0.0
              </li>
            </ul>
          </div>
        </div>

        {/* Footer Bottom */}
        <div className="footer-bottom">
          <div className="footer-copyright">
            <p>
              &copy; {currentYear} {t('footer.copyright', 'AushadhiAI. All rights reserved.')}
            </p>
          </div>

          <div className="footer-disclaimer">
            <p>
              <strong>{t('footer.medicalDisclaimer', 'Medical Disclaimer')}:</strong>{' '}
              {t(
                'footer.medicalDisclaimerText',
                'Information provided is for educational purposes only. Always consult healthcare professionals for medical advice.'
              )}
            </p>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
