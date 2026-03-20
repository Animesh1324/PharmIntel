import React from 'react';
import { useLocation } from 'react-router-dom';

interface PageTransitionProps {
  children: React.ReactNode;
}

export default function PageTransition({ children }: PageTransitionProps) {
  const location = useLocation();

  return (
    <div className="page-transition-shell">
      <div key={location.pathname} className="page-transition-content">
        {children}
      </div>
    </div>
  );
}
