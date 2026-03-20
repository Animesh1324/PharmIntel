import React from 'react';
import styles from './Toast.module.css';

interface ToastProps {
  message: string;
  visible: boolean;
  onDismiss?: () => void;
}

const Toast: React.FC<ToastProps> = ({ message, visible, onDismiss }) => {
  return (
    <div
      role="status"
      aria-live="polite"
      onClick={onDismiss}
      className={`${styles['toast']} ${visible ? styles['visible'] : ''}`}
    >
      {message}
    </div>
  );
};

export default Toast;

