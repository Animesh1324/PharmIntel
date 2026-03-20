import React from 'react';
import colorSystem from '../../constants/colorSystem.js';
import { formatDate } from '../../utils/formatUtils.js';

export default function MedicineHistoryChart({ timeline = [] }) {
  if (!timeline.length) {
    return <p style={{ margin: 0, color: colorSystem.light.textSecondary }}>No history available yet.</p>;
  }

  const maxValue = Math.max(...timeline.map((item) => item.medicineCount), 1);
  const points = timeline
    .map((item, index) => {
      const x = (index / Math.max(timeline.length - 1, 1)) * 100;
      const y = 100 - (item.medicineCount / maxValue) * 84;
      return `${x},${y}`;
    })
    .join(' ');

  return (
    <div style={{ display: 'grid', gap: 12 }}>
      <svg viewBox="0 0 100 100" style={{ width: '100%', height: 220 }}>
        <defs>
          <linearGradient id="historyLine" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor={colorSystem.brand.primary} />
            <stop offset="100%" stopColor={colorSystem.brand.secondary} />
          </linearGradient>
        </defs>
        <polyline
          fill="none"
          points={points}
          stroke="url(#historyLine)"
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth="4"
        />
      </svg>
      <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
        {timeline.map((item) => (
          <span key={item.date} style={{ color: colorSystem.light.textSecondary, fontSize: 12 }}>
            {formatDate(item.date)}: {item.medicineCount} meds
          </span>
        ))}
      </div>
    </div>
  );
}
