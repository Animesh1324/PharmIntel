import React from 'react';
import { Link } from 'react-router-dom';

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
      className={className}
      style={{
        marginBottom: '1.5rem',
        fontSize: '0.875rem',
      }}
    >
      <ol
        style={{
          display: 'flex',
          gap: '0.5rem',
          alignItems: 'center',
          listStyle: 'none',
          padding: 0,
          margin: 0,
        }}
      >
        {items.map((item, index) => (
          <li key={index} style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            {item.path ? (
              <Link
                to={item.path}
                style={{
                  color: 'var(--accent)',
                  textDecoration: 'none',
                }}
              >
                {item.label}
              </Link>
            ) : (
              <span style={{ color: 'var(--text)', fontWeight: 500 }}>{item.label}</span>
            )}

            {index < items.length - 1 && (
              <span style={{ color: 'var(--text-secondary)', margin: '0 0.25rem' }}>
                /
              </span>
            )}
          </li>
        ))}
      </ol>
    </nav>
  );
};

export default Breadcrumb;
