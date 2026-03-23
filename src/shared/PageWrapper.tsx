import React from 'react';
import styles from './PageWrapper.module.css';

interface PageWrapperProps {
  title?: string;
  children: React.ReactNode;
  fullWidth?: boolean;
}

const PageWrapper: React.FC<PageWrapperProps> = ({ title, children, fullWidth }) => {
  return (
    <div
      className={`max-w-6xl mx-auto px-4 md:px-6 lg:px-8 mt-10 ${styles['wrapper']} ${
        fullWidth ? styles['fullWidth'] : styles['constrained']
      }`}
      data-testid="page-wrapper"
    >
      {title ? (
        <header className={styles['header']}>
          <h2 className={styles['title']}>{title}</h2>
        </header>
      ) : null}
      {children}
    </div>
  );
};

export default PageWrapper;
