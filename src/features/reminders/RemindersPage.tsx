/**
 * RemindersPage Component
 * Main page for managing medication reminders
 */

import React, { useState, useEffect } from 'react';
import { reminderService } from './reminderService';
import type { MedicationReminder } from './types';
import { ReminderCard } from './ReminderCard';
import { ReminderForm } from './ReminderForm';
import styles from './Reminders.module.css';

export const RemindersPage: React.FC = () => {
  const [reminders, setReminders] = useState<MedicationReminder[]>([]);
  const [showModal, setShowModal] = useState(false);
  const [editingReminder, setEditingReminder] = useState<MedicationReminder | undefined>();
  const [notificationPermission, setNotificationPermission] = useState<NotificationPermission>('default');
  const [stats, setStats] = useState({
    total: 0,
    active: 0,
    inactive: 0,
    upcoming: 0,
  });
  const [upcomingReminders, setUpcomingReminders] = useState<
    Array<{ reminder: MedicationReminder; nextTime: Date }>
  >([]);

  const loadData = React.useCallback(() => {
    setReminders(reminderService.getReminders());
    const serviceStats = reminderService.getStats();
    setStats({
      total: serviceStats.total,
      active: serviceStats.enabled,
      inactive: serviceStats.disabled,
      upcoming: serviceStats.upcomingToday,
    });
    setUpcomingReminders(reminderService.getUpcomingReminders());
  }, []);

  useEffect(() => {
    loadData();
    setNotificationPermission(reminderService.getNotificationPermission());

    const handleUpdate = () => {
      loadData();
    };

    reminderService.addListener(handleUpdate);

    return () => {
      reminderService.removeListener(handleUpdate);
    };
  }, [loadData]);

  const handleAddReminder = () => {
    setEditingReminder(undefined);
    setShowModal(true);
  };

  const handleEditReminder = (reminder: MedicationReminder) => {
    setEditingReminder(reminder);
    setShowModal(true);
  };

  const handleSaveReminder = (reminder: Omit<MedicationReminder, 'id'> | MedicationReminder) => {
    if ('id' in reminder) {
      reminderService.updateReminder(reminder.id, reminder);
    } else {
      reminderService.addReminder(reminder);
    }
    setShowModal(false);
    setEditingReminder(undefined);
  };

  const handleDeleteReminder = (id: string) => {
    reminderService.deleteReminder(id);
  };

  const handleToggleReminder = (id: string) => {
    reminderService.toggleReminder(id);
  };

  const handleRequestPermission = async () => {
    const permission = await reminderService.requestNotificationPermission();
    setNotificationPermission(permission);
  };

  const formatNextTime = (date: Date) => {
    const now = new Date();
    const diff = date.getTime() - now.getTime();
    const hours = Math.floor(diff / (1000 * 60 * 60));
    const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));

    if (hours < 1) {
      return `in ${minutes} min`;
    } else if (hours < 24) {
      return `in ${hours}h ${minutes}m`;
    } else {
      return date.toLocaleDateString('en-US', { 
        month: 'short', 
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      });
    }
  };

  return (
      <div className={styles['remindersPage']}>
        <div className={styles['header']}>
          <h1>💊 Medication Reminders</h1>
          <button className={styles['btnAdd']} onClick={handleAddReminder}>
            + Add Reminder
          </button>
        </div>

        {notificationPermission !== 'granted' && (
          <div className={styles['permissionBanner']}>
            <div className={styles['bannerContent']}>
              <span className={styles['bannerIcon']}>🔔</span>
              <div>
                <h3>Enable Notifications</h3>
                <p>Allow notifications to receive medication reminders on time</p>
              </div>
            </div>
            <button className={styles['btnEnable']} onClick={handleRequestPermission}>
              Enable Notifications
            </button>
          </div>
        )}

        <div className={styles['statsGrid']}>
          <div className={styles['statCard']}>
            <div className={styles['statValue']}>{stats.total}</div>
            <div className={styles['statLabel']}>Total Reminders</div>
          </div>
          <div className={styles['statCard']}>
            <div className={styles['statValue']}>{stats.active}</div>
            <div className={styles['statLabel']}>Active</div>
          </div>
          <div className={styles['statCard']}>
            <div className={styles['statValue']}>{stats.upcoming}</div>
            <div className={styles['statLabel']}>Upcoming (24h)</div>
          </div>
        </div>

        {upcomingReminders.length > 0 && (
          <div className={styles['upcomingSection']}>
            <h2>📅 Upcoming Reminders</h2>
            <div className={styles['upcomingList']}>
              {upcomingReminders.slice(0, 5).map((item, index) => (
                <div key={index} className={styles['upcomingItem']}>
                  <div className={styles['upcomingTime']}>
                    {item.nextTime.toLocaleTimeString('en-US', {
                      hour: '2-digit',
                      minute: '2-digit',
                    })}
                    <span className={styles['timeAgo']}>{formatNextTime(item.nextTime)}</span>
                  </div>
                  <div className={styles['upcomingDrug']}>
                    <strong>{item.reminder.drugName}</strong>
                    <span>{item.reminder.dose}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        <div className={styles['remindersSection']}>
          <h2>All Reminders</h2>
          {reminders.length === 0 ? (
            <div className={styles['emptyState']}>
              <div className={styles['emptyIcon']}>💊</div>
              <h3>No reminders yet</h3>
              <p>Add your first medication reminder to get started</p>
              <button className={styles['btnAdd']} onClick={handleAddReminder}>
                + Add Your First Reminder
              </button>
            </div>
          ) : (
            <div className={styles['remindersGrid']}>
              {reminders.map(reminder => (
                <ReminderCard
                  key={reminder.id}
                  reminder={reminder}
                  onToggle={handleToggleReminder}
                  onEdit={handleEditReminder}
                  onDelete={handleDeleteReminder}
                />
              ))}
            </div>
          )}
        </div>

        {showModal && (
          <div className={styles['modalOverlay']} onClick={() => setShowModal(false)}>
            <div className={styles['modalContent']} onClick={e => e.stopPropagation()}>
              <ReminderForm
                reminder={editingReminder}
                onSave={handleSaveReminder}
                onCancel={() => {
                  setShowModal(false);
                  setEditingReminder(undefined);
                }}
              />
            </div>
          </div>
        )}
      </div>
    );
};

export default RemindersPage;
