import React from 'react';
import colorSystem from '../../constants/colorSystem.js';
import { formatCurrency, formatDate } from '../../utils/formatUtils.js';

export default function SpendingChart({ timeline = [] }) {
  if (!timeline.length) {
    return <p style={{ margin: 0, color: colorSystem.light.textSecondary }}>No spend data available yet.</p>;
  }

  const maxSpend = Math.max(...timeline.map((item) => item.spend), 1);

  return (
    <div style={{ display: 'grid', gap: 12 }}>
      <div style={{ display: 'grid', gap: 10 }}>
        {timeline.map((item) => (
          <div key={item.date} style={{ display: 'grid', gap: 6 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', gap: 12 }}>
              <span style={{ color: colorSystem.light.textSecondary, fontSize: 13 }}>{formatDate(item.date)}</span>
              <strong style={{ color: colorSystem.light.textPrimary, fontSize: 13 }}>
                {formatCurrency(item.spend)}
              </strong>
            </div>
            <div
              style={{
                height: 12,
                borderRadius: 999,
                background: 'rgba(199,216,233,0.4)',
                overflow: 'hidden',
              }}
            >
              <div
                style={{
                  width: `${(item.spend / maxSpend) * 100}%`,
                  height: '100%',
                  borderRadius: 999,
                  background: 'linear-gradient(135deg, #5fdab8 0%, #2bb7a5 100%)',
                }}
              />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
