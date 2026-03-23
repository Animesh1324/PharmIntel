/* eslint-disable react-refresh/only-export-components */
import { lazy } from 'react';
import type { RouteObject } from 'react-router-dom';
import LazyLoad from '../shared/LazyLoad';
import ProtectedRoute from '../shared/ProtectedRoute';
import DatabaseLoader from '../features/db/DatabaseLoader';

// Eager imports for critical pages
import NotFoundPage from '../features/not-found/NotFoundPage';
import PasskeyManagementPage from '../features/auth/PasskeyManagementPage';
import LanguagePreferencesPage from '../features/auth/LanguagePreferencesPage';
import PrivacyPolicyPage from '../features/legal/PrivacyPolicyPage';
import TermsOfServicePage from '../features/legal/TermsOfServicePage';
import SplashScreen from '../screens/SplashScreen.jsx';
import LandingPage from '../features/landing/LandingPage';

// Lazy imports for better code splitting
const LoginPage = lazy(() => import('../features/auth/LoginPage'));
const SignupPage = lazy(() => import('../features/auth/SignupPage'));
const HomePage = lazy(() => import('../features/home/HomePage'));
const DashboardPage = lazy(() => import('../features/dashboard/DashboardPage'));
const ArticlesScreen = lazy(() => import('../features/articles/ArticlesScreen.tsx'));
const ArticleDetailScreen = lazy(() => import('../features/articles/ArticleDetailScreen.tsx'));
const MedicinesPage = lazy(() => import('../features/medicines/MedicinesPage'));
const MedicineSearchPage = lazy(() => import('../features/medicine-search/MedicineSearchPage'));
const MedicineDetailsPage = lazy(() => import('../features/medicine-details/MedicineDetailsPage'));
const ComparisonPage = lazy(() =>
  import('../features/comparison/ComparisonPage').then((m) => ({ default: m.ComparisonPage }))
);
const AnalyticsPage = lazy(() => import('../features/analytics/AnalyticsPage'));
const AIRecommendationsPage = lazy(() => import('../features/ai-recommendations/AIRecommendationsPage'));
const ChatAssistantPage = lazy(() => import('../features/chat-assistant/ChatAssistantPage'));
const RemindersPage = lazy(() => import('../features/reminders/RemindersPage'));
const ResourcesPage = lazy(() => import('../features/resources/ResourcesPage'));
const PrescriptionUploadScreen = lazy(() => import('../features/prescription/PrescriptionUploadScreen.jsx'));
const PrescriptionHistoryPage = lazy(() => import('../features/prescription/PrescriptionHistoryPage'));
const ProductScanScreen = lazy(() => import('../features/productScanner/ProductScanScreen.jsx'));

/**
 * Helper component to create protected lazy-loaded routes
 */
const ProtectedLazyRoute: React.FC<{ component: React.ComponentType }> = ({ component: Component }) => (
  <ProtectedRoute
    component={() => (
      <DatabaseLoader>
        <LazyLoad component={Component} />
      </DatabaseLoader>
    )}
  />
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
    element: <SplashScreen />,
  },
  {
    path: '/landing',
    element: <LandingPage />,
  },
  {
    path: '/login',
    element: <LazyLoad component={LoginPage} />,
  },
  {
    path: '/signup',
    element: <LazyLoad component={SignupPage} />,
  },
  {
    path: '/account/passkeys',
    element: <ProtectedLazyRoute component={PasskeyManagementPage} />,
  },
  {
    path: '/account/language-preferences',
    element: <ProtectedLazyRoute component={LanguagePreferencesPage} />,
  },
  {
    path: '/privacy',
    element: <PrivacyPolicyPage />,
  },
  {
    path: '/terms',
    element: <TermsOfServicePage />,
  },
  {
    path: '/articles',
    element: <LazyLoad component={ArticlesScreen} />,
  },
  {
    path: '/articles/:articleId',
    element: <LazyLoad component={ArticleDetailScreen} />,
  },

  // Protected routes (require authentication)
  {
    path: '/dashboard',
    element: <ProtectedLazyRoute component={DashboardPage} />,
  },
  {
    path: '/home',
    element: <ProtectedLazyRoute component={HomePage} />,
  },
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
  {
    path: '/reminders',
    element: <ProtectedLazyRoute component={RemindersPage} />,
  },
  {
    path: '/resources',
    element: <ProtectedLazyRoute component={ResourcesPage} />,
  },
  {
    path: '/prescription/upload',
    element: <ProtectedLazyRoute component={PrescriptionUploadScreen} />,
  },
  {
    path: '/prescription/history',
    element: <ProtectedLazyRoute component={PrescriptionHistoryPage} />,
  },
  {
    path: '/product-scanner',
    element: <ProtectedLazyRoute component={ProductScanScreen} />,
  },

  // Fallback route
  {
    path: '*',
    element: <NotFoundPage />,
  },
];

export default routes;
