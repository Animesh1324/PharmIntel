import React from 'react';
import colorSystem from '../constants/colorSystem.js';
import shadows from '../constants/shadows.js';
import { radiusSystem, spacingSystem } from '../constants/spacingSystem.js';
import typographySystem from '../constants/typographySystem.js';

export default function PremiumSearchBar({
  value,
  onChange,
  placeholder = 'Search medicines, brands, or active ingredients',
  rightSlot,
  style,
  ...props
}) {
  return (
    <div
      style={{
        display: 'grid',
        gridTemplateColumns: '1fr auto',
        alignItems: 'center',
        gap: spacingSystem[3],
        minHeight: 68,
        padding: `0 ${spacingSystem[4]}px`,
        borderRadius: radiusSystem.pill,
        border: `1px solid ${colorSystem.light.border}`,
        background: colorSystem.light.surfaceStrong,
        boxShadow: shadows.glass,
        backdropFilter: 'blur(20px)',
        ...style,
      }}
    >
      <input
        {...props}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        style={{
          border: 0,
          outline: 0,
          background: 'transparent',
          color: colorSystem.light.textPrimary,
          fontFamily: typographySystem.fontFamily.sans,
          fontSize: typographySystem.scale.bodyLg,
        }}
      />
      {rightSlot}
    </div>
  );
}
