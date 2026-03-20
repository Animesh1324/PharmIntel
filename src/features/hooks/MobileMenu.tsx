import React from 'react';
import './styles/MobileMenu.css';

interface MobileMenuProps {
  isOpen: boolean;
  onClose: () => void;
  children: React.ReactNode;
}

/**
 * MobileMenu Component
 * Slide-out menu for mobile devices
 */
export const MobileMenu: React.FC<MobileMenuProps> = ({ isOpen, onClose, children }) => {
  return (
    <>
      {/* Overlay */}
      {isOpen && (
        <div className="mobile-menu-overlay" onClick={onClose} />
      )}

      {/* Menu */}
      <div className={`mobile-menu ${isOpen ? 'mobile-menu--open' : ''}`}>
        <div className="mobile-menu__header">
          <button
            className="mobile-menu__close"
            onClick={onClose}
            type="button"
            aria-label="Close menu"
          >
            ✕
          </button>
        </div>
        <div className="mobile-menu__content">
          {children}
        </div>
      </div>
    </>
  );
};

export default MobileMenu;
