import React from 'react';
import { radiusSystem, spacingSystem } from '../constants/spacingSystem.js';

export default function LoadingShimmer({ lines = 3, card = false, style }) {
  return (
    <div style={{ display: 'grid', gap: spacingSystem[3], ...style }}>
      {Array.from({ length: lines }).map((_, index) => (
        <div
          key={`${card ? 'card' : 'line'}-${index}`}
          style={{
            minHeight: card ? 116 : 14,
            borderRadius: card ? radiusSystem.md : radiusSystem.pill,
            background:
              'linear-gradient(90deg, rgba(199,216,233,0.4), rgba(255,255,255,0.86), rgba(199,216,233,0.4))',
            backgroundSize: '200% 100%',
            animation: 'pharmaintel-shimmer 1.2s linear infinite',
          }}
        />
      ))}
      <style>{`
        @keyframes pharmaintel-shimmer {
          0% { background-position: 200% 0; }
          100% { background-position: -200% 0; }
        }
      `}</style>
    </div>
  );
}
