import React from 'react';
import { Link } from 'react-router-dom';
import styles from './Breadcrumb.module.css';

export interface BreadcrumbItem {
  label: string;
  path?: string;
}

interface BreadcrumbProps {
  items: BreadcrumbItem[];
  className?: string;
}

/**
 * Breadcrumb Component
 * Shows navigation hierarchy and current location
 * Helps users understand their position in the app
 */
const Breadcrumb: React.FC<BreadcrumbProps> = ({ items, className }) => {
  return (
    <nav
      aria-label="Breadcrumb"
      className={`${styles['nav']} ${className || ''}`}
    >
      <ol className={styles['list']}>
        {items.map((item, index) => (
          <React.Fragment key={index}>
            <li className={styles['item']}>
              {item.path ? (
                <Link
                  to={item.path}
                  className={styles['itemLink']}
                >
                  {item.label}
                </Link>
              ) : (
                <span className={styles['itemActive']}>{item.label}</span>
              )}
            </li>
            {index < items.length - 1 && (
              <span className={styles['separator']} aria-hidden="true">
                /
              </span>
            )}
          </React.Fragment>
        ))}
      </ol>
    </nav>
  );
};

export default Breadcrumb;
