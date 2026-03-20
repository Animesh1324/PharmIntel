import React from 'react';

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
      style={{
        position: 'fixed',
        bottom: 24,
        left: '50%',
        transform: 'translateX(-50%)',
        backgroundColor: 'rgba(0, 0, 0, 0.8)',
        color: 'white',
        padding: '10px 16px',
        borderRadius: 8,
        opacity: visible ? 1 : 0,
        pointerEvents: visible ? 'auto' : 'none',
        transition: 'opacity 200ms ease-in-out',
        maxWidth: '90%',
        textAlign: 'center',
        zIndex: 9999,
        cursor: onDismiss ? 'pointer' : 'default',
      }}
    >
      {message}
    </div>
  );
};

export default Toast;
