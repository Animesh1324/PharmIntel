import { memo, type ElementType, type HTMLAttributes, type ReactNode } from 'react';
import styles from './GlassCard.module.css';

type GlassCardElement = 'article' | 'aside' | 'div' | 'section';
type GlassCardPadding = 'sm' | 'md' | 'lg';
type GlassCardDepth = 'surface' | 'floating';
type GlassCardTone = 'default' | 'accent' | 'success';

export interface GlassCardProps extends HTMLAttributes<HTMLElement> {
  as?: GlassCardElement;
  children: ReactNode;
  padding?: GlassCardPadding;
  depth?: GlassCardDepth;
  tone?: GlassCardTone;
  interactive?: boolean;
  glow?: boolean;
}

const classNameMap = {
  padding: {
    sm: styles['paddingSm'],
    md: styles['paddingMd'],
    lg: styles['paddingLg'],
  },
  depth: {
    surface: styles['depthSurface'],
    floating: styles['depthFloating'],
  },
  tone: {
    default: '',
    accent: styles['toneAccent'],
    success: styles['toneSuccess'],
  },
} as const;

function GlassCardComponent({
  as = 'div',
  children,
  padding = 'md',
  depth = 'surface',
  tone = 'default',
  interactive = false,
  glow = false,
  className,
  ...props
}: GlassCardProps) {
  const Component = as as ElementType;
  const classes = `${styles['root']} ${classNameMap.padding[padding]} ${classNameMap.depth[depth]} ${classNameMap.tone[tone]} ${interactive ? styles['interactive'] : ''} ${glow ? styles['glow'] : ''} ${className || ''}`.trim();

  return (
    <Component className={classes} {...props}>
      {children}
    </Component>
  );
}

export const GlassCard = memo(GlassCardComponent);
