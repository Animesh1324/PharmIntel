import React, { Suspense } from 'react';
import LoadingPlaceholder from './LoadingPlaceholder';

interface LazyLoadProps {
  component: React.ComponentType;
  fallback?: React.ReactNode;
}

/**
 * Lazy load component wrapper with Suspense
 * Enables code splitting and reduces initial bundle size
 */
const LazyLoad: React.FC<LazyLoadProps> = ({ 
  component: Component, 
  fallback = <LoadingPlaceholder /> 
}) => (
  <Suspense fallback={fallback}>
    <Component />
  </Suspense>
);

export default LazyLoad;
