import React from 'react';
import gradients from '../constants/gradients.js';
import shadows from '../constants/shadows.js';

export default function ScannerFAB({ label = 'Scan', style, ...props }) {
  return (
    <button
      {...props}
      style={{
        position: 'fixed',
        right: 24,
        bottom: 24,
        width: 64,
        height: 64,
        border: 0,
        borderRadius: 999,
        background: gradients.blueMint,
        color: '#fff',
        boxShadow: shadows.lg,
        cursor: 'pointer',
        fontWeight: 700,
        letterSpacing: '-0.01em',
        zIndex: 20,
        ...style,
      }}
    >
      {label}
    </button>
  );
}
