/* eslint-disable react-refresh/only-export-components */
import { lazy } from 'react';
import type { RouteObject } from 'react-router-dom';
import LazyLoad from '../shared/LazyLoad';
import ProtectedRoute from '../shared/ProtectedRoute';

// Eager imports for critical pages
import HomePage from '../features/home/HomePage';
import NotFoundPage from '../features/not-found/NotFoundPage';
import LoginPage from '../features/auth/LoginPage';
import SignupPage from '../features/auth/SignupPage';
import PasskeyManagementPage from '../features/auth/PasskeyManagementPage';
import PrivacyPolicyPage from '../features/legal/PrivacyPolicyPage';
import TermsOfServicePage from '../features/legal/TermsOfServicePage';

// Lazy imports for better code splitting
const MedicinesPage = lazy(() => import('../features/medicines/MedicinesPage'));
const MedicineSearchPage = lazy(() => import('../features/medicine-search/MedicineSearchPage'));
const MedicineDetailsPage = lazy(() => import('../features/medicine-details/MedicineDetailsPage'));
const ComparisonPage = lazy(() =>
  import('../features/comparison/ComparisonPage').then((m) => ({ default: m.ComparisonPage }))
);
const AnalyticsPage = lazy(() => import('../features/analytics/AnalyticsPage'));
const AIRecommendationsPage = lazy(() => import('../features/ai-recommendations/AIRecommendationsPage'));
const ChatAssistantPage = lazy(() => import('../features/chat-assistant/ChatAssistantPage'));

/**
 * Helper component to create protected lazy-loaded routes
 */
const ProtectedLazyRoute: React.FC<{ component: React.ComponentType }> = ({ component: Component }) => (
  <ProtectedRoute component={() => <LazyLoad component={Component} />} />
);

/**
 * Application routes configuration
 * Public routes: /, /login, /signup, *
 * Protected routes: /medicines, /search, /medicine/:id, /comparisons, /analytics, /ai-recommendations, /chat-assistant
 * Organized hierarchically for better maintainability and lazy loading support
 */
export const routes: RouteObject[] = [
  // Public routes
  {
    path: '/',
    element: <HomePage />,
  },
  {
    path: '/login',
    element: <LoginPage />,
  },
  {
    path: '/signup',
    element: <SignupPage />,
  },
  {
    path: '/account/passkeys',
    element: <ProtectedLazyRoute component={PasskeyManagementPage} />,
  },
  {
    path: '/privacy',
    element: <PrivacyPolicyPage />,
  },
  {
    path: '/terms',
    element: <TermsOfServicePage />,
  },

  // Protected routes (require authentication)
  {
    path: '/medicines',
    element: <ProtectedLazyRoute component={MedicinesPage} />,
  },
  {
    path: '/search',
    element: <ProtectedLazyRoute component={MedicineSearchPage} />,
  },
  {
    path: '/medicine/:id',
    element: <ProtectedLazyRoute component={MedicineDetailsPage} />,
  },
  {
    path: '/comparisons',
    element: <ProtectedLazyRoute component={ComparisonPage} />,
  },
  {
    path: '/analytics',
    element: <ProtectedLazyRoute component={AnalyticsPage} />,
  },
  {
    path: '/ai-recommendations',
    element: <ProtectedLazyRoute component={AIRecommendationsPage} />,
  },
  {
    path: '/chat-assistant',
    element: <ProtectedLazyRoute component={ChatAssistantPage} />,
  },

  // Fallback route
  {
    path: '*',
    element: <NotFoundPage />,
  },
];

export default routes;
