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
      className={`${styles['wrapper']} ${
        fullWidth ? styles['fullWidth'] : styles['constrained']
      }`}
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
