import React from 'react';
import colorSystem from '../constants/colorSystem.js';
import gradients from '../constants/gradients.js';
import shadows from '../constants/shadows.js';
import { radiusSystem, spacingSystem } from '../constants/spacingSystem.js';
import typographySystem from '../constants/typographySystem.js';

const variantStyles = {
  primary: {
    background: gradients.blueMint,
    color: '#fff',
    border: '1px solid transparent',
    boxShadow: '0 18px 28px rgba(47, 147, 255, 0.22)',
  },
  secondary: {
    background: 'rgba(255, 255, 255, 0.76)',
    color: colorSystem.light.textPrimary,
    border: `1px solid ${colorSystem.light.border}`,
    boxShadow: shadows.xs,
  },
  danger: {
    background: gradients.danger,
    color: '#fff',
    border: '1px solid transparent',
    boxShadow: '0 18px 28px rgba(223, 91, 103, 0.18)',
  },
  ghost: {
    background: 'transparent',
    color: colorSystem.brand.primaryStrong,
    border: `1px solid ${colorSystem.light.border}`,
    boxShadow: 'none',
  },
};

export default function NeoButton({
  children,
  variant = 'primary',
  loading = false,
  fullWidth = false,
  style,
  ...props
}) {
  return (
    <button
      {...props}
      disabled={props.disabled || loading}
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        gap: spacingSystem[3],
        minHeight: 48,
        width: fullWidth ? '100%' : undefined,
        padding: `0 ${spacingSystem[6]}px`,
        borderRadius: radiusSystem.pill,
        cursor: props.disabled || loading ? 'not-allowed' : 'pointer',
        fontFamily: typographySystem.fontFamily.sans,
        fontSize: typographySystem.scale.body,
        fontWeight: typographySystem.weights.semibold,
        letterSpacing: typographySystem.tracking.base,
        transition: 'transform 220ms ease, box-shadow 220ms ease, opacity 220ms ease',
        opacity: props.disabled || loading ? 0.62 : 1,
        ...variantStyles[variant],
        ...style,
      }}
    >
      {loading ? 'Working...' : children}
    </button>
  );
}
