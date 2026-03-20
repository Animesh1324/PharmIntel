/**
 * Update Notification Banner Component
 * Displays notification when app update is available
 */

import React, { useEffect, useState } from 'react';
import { updateNotificationService } from '../services/updateNotificationService';
import './UpdateNotificationBanner.css';

export const UpdateNotificationBanner: React.FC = () => {
  const [showUpdate, setShowUpdate] = useState(false);
  const [isRefreshing, setIsRefreshing] = useState(false);

  useEffect(() => {
    // Check if update was dismissed recently
    if (updateNotificationService.isUpdateDismissed()) {
      return;
    }

    // Subscribe to update notifications
    const unsubscribe = updateNotificationService.onUpdateAvailable(
      (available) => {
        if (available) {
          setShowUpdate(true);
        }
      }
    );

    // Check current status
    if (updateNotificationService.isUpdateAvailable()) {
      setShowUpdate(true);
    }

    return unsubscribe;
  }, []);

  const handleRefresh = () => {
    setIsRefreshing(true);
    updateNotificationService.refreshApp();
  };

  const handleDismiss = () => {
    updateNotificationService.dismissUpdate();
    setShowUpdate(false);
  };

  if (!showUpdate) return null;

  return (
    <div className="update-notification-banner">
      <div className="update-notification-content">
        <div className="update-notification-icon">
          <svg
            width="20"
            height="20"
            viewBox="0 0 20 20"
            fill="currentColor"
          >
            <path d="M10 1C5.03 1 1 5.03 1 10s4.03 9 9 9 9-4.03 9-9S14.97 1 10 1zm0 16c-3.87 0-7-3.13-7-7s3.13-7 7-7 7 3.13 7 7-3.13 7-7 7zm3.5-9H10.5V6.5h-1v3.5H6.5v1h3v3.5h1v-3.5h3.5v-1z" />
          </svg>
        </div>
        <div className="update-notification-text">
          <strong>Update Available</strong>
          <p>A new version of AushadhiAI is ready. Refresh to get the latest features and improvements.</p>
        </div>
      </div>
      <div className="update-notification-actions">
        <button
          onClick={handleDismiss}
          disabled={isRefreshing}
          className="update-btn-dismiss"
          aria-label="Dismiss update notification"
        >
          Later
        </button>
        <button
          onClick={handleRefresh}
          disabled={isRefreshing}
          className="update-btn-refresh"
          aria-label="Refresh to update app"
        >
          {isRefreshing ? 'Refreshing...' : 'Refresh'}
        </button>
      </div>
    </div>
  );
};

export default UpdateNotificationBanner;
