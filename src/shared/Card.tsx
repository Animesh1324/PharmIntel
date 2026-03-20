import React, { type ReactNode } from 'react';

export interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  children: ReactNode;
  padding?: 'sm' | 'md' | 'lg';
  shadow?: 'sm' | 'md' | 'lg';
  hoverable?: boolean;
}

/**
 * Card Component
 * Simple container for grouping content
 */
export const Card: React.FC<CardProps> = ({
  children,
  padding = 'md',
  shadow = 'md',
  hoverable = false,
  className,
  ...props
}) => {
  const cardClasses = [
    'card',
    `card--padding-${padding}`,
    `card--shadow-${shadow}`,
    hoverable && 'card--hoverable',
    className,
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <div className={cardClasses} {...props}>
      {children}
    </div>
  );
};

Card.displayName = 'Card';

export interface CardHeaderProps extends React.HTMLAttributes<HTMLDivElement> {
  children: ReactNode;
  title?: string;
}

export const CardHeader: React.FC<CardHeaderProps> = ({ children, title, className, ...props }) => {
  return (
    <div className={`card__header ${className || ''}`} {...props}>
      {title && <h3 className="card__header-title">{title}</h3>}
      {children}
    </div>
  );
};

CardHeader.displayName = 'CardHeader';

export interface CardBodyProps extends React.HTMLAttributes<HTMLDivElement> {
  children: ReactNode;
}

export const CardBody: React.FC<CardBodyProps> = ({ children, className, ...props }) => {
  return (
    <div className={`card__body ${className || ''}`} {...props}>
      {children}
    </div>
  );
};

CardBody.displayName = 'CardBody';

export interface CardFooterProps extends React.HTMLAttributes<HTMLDivElement> {
  children: ReactNode;
}

export const CardFooter: React.FC<CardFooterProps> = ({ children, className, ...props }) => {
  return (
    <div className={`card__footer ${className || ''}`} {...props}>
      {children}
    </div>
  );
};

CardFooter.displayName = 'CardFooter';

export default Card;
