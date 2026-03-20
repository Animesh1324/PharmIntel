/**
 * Medication Reminder Service
 * Manages medication reminders using localStorage and Web Notifications API
 */

import { logger } from '../../utils/logger';
import type { MedicationReminder, ReminderNotification } from './types';

const STORAGE_KEY = 'pharma_medication_reminders';
const NOTIFICATION_PERMISSION_KEY = 'pharma_notification_permission_requested';

class ReminderService {
  private listeners: Array<() => void> = [];
  private checkInterval: number | null = null;
  private notificationPermission: NotificationPermission = 'default';

  constructor() {
    this.initializeNotifications();
    this.startReminderCheck();
  }

  private async initializeNotifications() {
    if (!('Notification' in window)) {
      logger.warn('This browser does not support notifications');
      return;
    }

    this.notificationPermission = Notification.permission;

    const permissionRequested = localStorage.getItem(NOTIFICATION_PERMISSION_KEY);
    if (!permissionRequested && Notification.permission === 'default') {
      await this.requestNotificationPermission();
    }
  }

  async requestNotificationPermission(): Promise<NotificationPermission> {
    if (!('Notification' in window)) {
      return 'denied';
    }

    try {
      const permission = await Notification.requestPermission();
      this.notificationPermission = permission;
      localStorage.setItem(NOTIFICATION_PERMISSION_KEY, 'true');
      this.notifyListeners();
      return permission;
    } catch (error) {
      logger.error('Error requesting notification permission:', { error });
      return 'denied';
    }
  }

  getNotificationPermission(): NotificationPermission {
    return this.notificationPermission;
  }

  addListener(callback: () => void): void {
    this.listeners.push(callback);
  }

  removeListener(callback: () => void): void {
    this.listeners = this.listeners.filter(l => l !== callback);
  }

  private notifyListeners(): void {
    this.listeners.forEach(callback => callback());
  }

  getAllReminders(): MedicationReminder[] {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (!stored) return [];
      return JSON.parse(stored);
    } catch (error) {
      logger.error('Error reading reminders:', { error });
      return [];
    }
  }

  getReminders(): MedicationReminder[] {
    return this.getAllReminders();
  }

  getEnabledReminders(): MedicationReminder[] {
    return this.getAllReminders().filter(r => r.enabled);
  }

  addReminder(reminder: Omit<MedicationReminder, 'id'>): MedicationReminder {
    const reminders = this.getAllReminders();
    const newReminder: MedicationReminder = {
      ...reminder,
      id: `reminder_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
    };
    reminders.push(newReminder);
    this.saveReminders(reminders);
    this.notifyListeners();
    return newReminder;
  }

  updateReminder(id: string, updates: Partial<MedicationReminder>): MedicationReminder | null {
    const reminders = this.getAllReminders();
    const index = reminders.findIndex(r => r.id === id);
    
    if (index === -1) {
      return null;
    }

    const updated = { ...reminders[index], ...updates } as MedicationReminder;
    reminders[index] = updated;
    this.saveReminders(reminders);
    this.notifyListeners();
    return updated;
  }

  deleteReminder(id: string): boolean {
    const reminders = this.getAllReminders();
    const filtered = reminders.filter(r => r.id !== id);
    
    if (filtered.length === reminders.length) {
      return false;
    }

    this.saveReminders(filtered);
    this.notifyListeners();
    return true;
  }

  toggleReminder(id: string): boolean {
    const reminder = this.getAllReminders().find(r => r.id === id);
    if (!reminder) return false;

    this.updateReminder(id, { enabled: !reminder.enabled });
    return true;
  }

  private saveReminders(reminders: MedicationReminder[]) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(reminders));
    } catch (error) {
      logger.error('Error saving reminders:', { error });
    }
  }

  private checkReminders() {
    const now = new Date();
    const currentTime = `${now.getHours().toString().padStart(2, '0')}:${now.getMinutes().toString().padStart(2, '0')}`;
    const currentDateStr = now.toISOString().split('T')[0] || '';

    const reminders = this.getEnabledReminders();

    reminders.forEach(reminder => {
      if (reminder.startDate > currentDateStr) return;
      if (reminder.endDate && reminder.endDate < currentDateStr) return;

      if (reminder.times.includes(currentTime)) {
        const lastNotified = reminder.lastNotified ? new Date(reminder.lastNotified) : null;
        if (lastNotified) {
          const timeSinceLastNotification = now.getTime() - lastNotified.getTime();
          if (timeSinceLastNotification < 60000) {
            return;
          }
        }

        this.sendNotification({
          reminderId: reminder.id,
          drugName: reminder.drugName,
          dose: reminder.dose,
          time: currentTime,
          notes: reminder.notes,
        });

        this.updateReminder(reminder.id, { lastNotified: now.toISOString() });
      }
    });
  }

  private sendNotification(notification: ReminderNotification) {
    if (!('Notification' in window) || this.notificationPermission !== 'granted') {
      logger.info('Notification (would show):', { notification });
      return;
    }

    try {
      const title = `💊 Time for ${notification.drugName}`;
      const body = `Take ${notification.dose}${notification.notes ? `\n${notification.notes}` : ''}`;

      const notif = new Notification(title, {
        body,
        tag: notification.reminderId,
        requireInteraction: true,
        data: notification,
      });

      setTimeout(() => {
        notif.close();
      }, 30000);

      notif.onclick = () => {
        window.focus();
        notif.close();
      };
    } catch (error) {
      logger.error('Error sending notification:', { error });
    }
  }

  private startReminderCheck() {
    this.checkReminders();

    this.checkInterval = window.setInterval(() => {
      this.checkReminders();
    }, 60000);
  }

  stopReminderCheck() {
    if (this.checkInterval !== null) {
      clearInterval(this.checkInterval);
      this.checkInterval = null;
    }
  }

  getUpcomingReminders(): Array<{ reminder: MedicationReminder; nextTime: Date }> {
    const now = new Date();
    const currentTime = `${now.getHours().toString().padStart(2, '0')}:${now.getMinutes().toString().padStart(2, '0')}`;
    const currentDateStr = now.toISOString().split('T')[0] || '';

    const reminders = this.getEnabledReminders();
    const upcoming: Array<{ reminder: MedicationReminder; nextTime: Date }> = [];

    reminders.forEach(reminder => {
      if (reminder.startDate > currentDateStr) return;
      if (reminder.endDate && reminder.endDate < currentDateStr) return;

      reminder.times.forEach(time => {
        if (time >= currentTime) {
          const parts = time.split(':');
          const hoursStr = parts[0];
          const minutesStr = parts[1];
          
          if (hoursStr !== undefined && minutesStr !== undefined) {
            const hours = parseInt(hoursStr, 10);
            const minutes = parseInt(minutesStr, 10);
            const nextTime = new Date(now);
            nextTime.setHours(hours, minutes, 0, 0);
            upcoming.push({ reminder, nextTime });
          }
        }
      });
    });

    upcoming.sort((a, b) => a.nextTime.getTime() - b.nextTime.getTime());

    return upcoming;
  }

  getStats(): {
    total: number;
    enabled: number;
    disabled: number;
    upcomingToday: number;
  } {
    const all = this.getAllReminders();
    const enabled = all.filter(r => r.enabled);
    const upcoming = this.getUpcomingReminders();

    return {
      total: all.length,
      enabled: enabled.length,
      disabled: all.length - enabled.length,
      upcomingToday: upcoming.length,
    };
  }
}

export const reminderService = new ReminderService();
export default ReminderService;
