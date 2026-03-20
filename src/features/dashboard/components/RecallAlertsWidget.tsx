/**
 * Recall Alerts Dashboard Widget
 * Shows real-time FDA recall alerts for active medications
 */

import { useState, useEffect, useCallback } from 'react';
import { logger } from '../../../utils/logger';
import { externalAPIService } from '../../../services/externalAPIService';
import type { FDARecall } from '../../../services/fdaService';
import styles from './RecallAlertsWidget.module.css';

interface RecallAlert {
  drugName: string;
  recalls: FDARecall[];
  alertLevel: 'critical' | 'warning' | 'info' | 'clear';
}

interface RecallAlertsWidgetProps {
  activeMedications?: string[]; // Drug names
  patientId?: number;
  maxDisplay?: number;
}

export default function RecallAlertsWidget({
  activeMedications = [],
  maxDisplay = 5,
}: RecallAlertsWidgetProps) {
  const [alerts, setAlerts] = useState<RecallAlert[]>([]);
  const [loading, setLoading] = useState(true);
  const [lastChecked, setLastChecked] = useState<Date | null>(null);

  const checkRecalls = useCallback(async () => {
    if (activeMedications.length === 0) {
      setLoading(false);
      return;
    }

    setLoading(true);
    try {
      const recallAlerts = await externalAPIService.getRecallAlerts(activeMedications);
      setAlerts(recallAlerts);
      setLastChecked(new Date());
    } catch (error) {
      logger.error('Error checking recalls:', { error });
    } finally {
      setLoading(false);
    }
  }, [activeMedications]);

  useEffect(() => {
    checkRecalls();
    
    // Auto-refresh every 6 hours
    const interval = setInterval(checkRecalls, 6 * 60 * 60 * 1000);
    
    return () => clearInterval(interval);
  }, [checkRecalls]);

  const criticalAlerts = alerts.filter((a) => a.alertLevel === 'critical');
  const warningAlerts = alerts.filter((a) => a.alertLevel === 'warning');
  const totalAlerts = criticalAlerts.length + warningAlerts.length;

  if (loading) {
    return (
      <div className={styles['widget']}>
        <div className={styles['widget-header']}>
          <h3>⚠️ Recall Alerts</h3>
        </div>
        <div className={styles['loading']}>
          <div className={styles['spinner']}></div>
          <p>Checking FDA database...</p>
        </div>
      </div>
    );
  }

  if (totalAlerts === 0) {
    return (
      <div className={styles['widget']}>
        <div className={styles['widget-header']}>
          <h3>✅ Recall Alerts</h3>
          {lastChecked && (
            <span className={styles['last-checked']}>
              Updated: {lastChecked.toLocaleTimeString()}
            </span>
          )}
        </div>
        <div className={styles['no-alerts']}>
          <div className={styles['check-icon']}>✓</div>
          <p>No active recalls for your medications</p>
          <button onClick={checkRecalls} className={styles['refresh-button']}>
            🔄 Refresh
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className={styles['widget']}>
      <div className={styles['widget-header']}>
        <h3>⚠️ Recall Alerts ({totalAlerts})</h3>
        {lastChecked && (
          <span className={styles['last-checked']}>
            Updated: {lastChecked.toLocaleTimeString()}
          </span>
        )}
      </div>

      {/* Critical Alerts */}
      {criticalAlerts.length > 0 && (
        <div className={styles['alert-section']}>
          <div className={styles['section-header-critical']}>
            <span className={styles['alert-icon']}>🚨</span>
            <strong>Critical Recalls ({criticalAlerts.length})</strong>
          </div>
          {criticalAlerts.slice(0, maxDisplay).map((alert, idx) => (
            <div key={idx} className={styles['alert-card-critical']}>
              <div className={styles['alert-header']}>
                <strong>{alert.drugName}</strong>
                <span className={styles['badge-critical']}>Class I</span>
              </div>
              {alert.recalls.slice(0, 1).map((recall, rIdx) => (
                <div key={rIdx} className={styles['recall-detail']}>
                  <p className={styles['recall-reason']}>
                    <strong>Reason:</strong> {recall.recallReason}
                  </p>
                  <p className={styles['recall-date']}>
                    Date: {recall.recallDate || 'N/A'}
                  </p>
                </div>
              ))}
              <div className={styles['alert-actions']}>
                <button className={styles['action-button-primary']}>
                  📞 Contact Patient
                </button>
                <button className={styles['action-button-secondary']}>
                  📋 View Details
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Warning Alerts */}
      {warningAlerts.length > 0 && (
        <div className={styles['alert-section']}>
          <div className={styles['section-header-warning']}>
            <span className={styles['alert-icon']}>⚠️</span>
            <strong>Recall Warnings ({warningAlerts.length})</strong>
          </div>
          {warningAlerts.slice(0, maxDisplay).map((alert, idx) => (
            <div key={idx} className={styles['alert-card-warning']}>
              <div className={styles['alert-header']}>
                <strong>{alert.drugName}</strong>
                <span className={styles['badge-warning']}>
                  Class {alert.recalls[0]?.recallClass?.replace('Class ', '')}
                </span>
              </div>
              {alert.recalls.slice(0, 1).map((recall, rIdx) => (
                <div key={rIdx} className={styles['recall-detail']}>
                  <p className={styles['recall-reason']}>
                    {recall.recallReason}
                  </p>
                </div>
              ))}
              <button className={styles['action-button-link']}>
                View Full Details →
              </button>
            </div>
          ))}
        </div>
      )}

      <div className={styles['widget-footer']}>
        <button onClick={checkRecalls} className={styles['refresh-button']}>
          🔄 Refresh Alerts
        </button>
        <a href="/resources" className={styles['view-all-link']}>
          View All Resources →
        </a>
      </div>
    </div>
  );
}
