import React from 'react';
import colorSystem from '../constants/colorSystem.js';
import gradients from '../constants/gradients.js';
import shadows from '../constants/shadows.js';
import { radiusSystem, spacingSystem } from '../constants/spacingSystem.js';

export default function GlassCard({
  children,
  style,
  padding = spacingSystem[6],
  glow = false,
  floating = false,
  borderAccent,
  ...props
}) {
  const baseStyle = {
    position: 'relative',
    display: 'flex',
    flexDirection: 'column',
    gap: spacingSystem[4],
    padding,
    borderRadius: radiusSystem.lg,
    border: `1px solid ${borderAccent || colorSystem.light.border}`,
    background: gradients.glassPanel,
    boxShadow: floating ? shadows.lg : shadows.glass,
    backdropFilter: 'blur(24px)',
    overflow: 'hidden',
  };

  const glowStyle = glow
    ? {
        boxShadow: `${baseStyle.boxShadow}, 0 0 0 1px rgba(108, 200, 255, 0.12), 0 0 38px ${colorSystem.light.glassGlow}`,
      }
    : null;

  return (
    <div {...props} style={{ ...baseStyle, ...glowStyle, ...style }}>
      {children}
    </div>
  );
}
