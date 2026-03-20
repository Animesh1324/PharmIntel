import React, { type ReactNode } from 'react';

export interface GlassmorphismCardProps extends React.HTMLAttributes<HTMLDivElement> {
  children: ReactNode;
  padding?: 'sm' | 'md' | 'lg';
  hoverable?: boolean;
  elevated?: boolean;
}

export function GlassmorphismCard({
  children,
  padding = 'md',
  hoverable = false,
  elevated = false,
  className,
  ...props
}: GlassmorphismCardProps) {
  const cardClasses = [
    'glass-card',
    `glass-card--${padding}`,
    hoverable && 'glass-card--hoverable',
    elevated && 'glass-card--elevated',
    className,
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <div className={cardClasses} {...props}>
      {children}
    </div>
  );
}

export default GlassmorphismCard;
