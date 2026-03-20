/**
 * Medication Reminder Types
 */

export interface MedicationReminder {
  id: string;
  drugName: string;
  dose: string;
  frequency: 'once-daily' | 'twice-daily' | 'three-times-daily' | 'four-times-daily' | 'custom';
  times: string[]; // Array of times in HH:MM format
  startDate: string; // ISO date string
  endDate?: string; // Optional end date for limited duration meds
  notes?: string;
  enabled: boolean;
  lastNotified?: string; // ISO timestamp of last notification
  prescriptionId?: string; // Link to prescription if available
}

export interface ReminderNotification {
  reminderId: string;
  drugName: string;
  dose: string;
  time: string;
  notes?: string;
}

export interface ReminderSchedule {
  reminderId: string;
  scheduledTime: Date;
  executed: boolean;
}

export type FrequencyOption = {
  value: MedicationReminder['frequency'];
  label: string;
  defaultTimes: string[];
};

export const FREQUENCY_OPTIONS: FrequencyOption[] = [
  {
    value: 'once-daily',
    label: 'Once Daily',
    defaultTimes: ['09:00'],
  },
  {
    value: 'twice-daily',
    label: 'Twice Daily',
    defaultTimes: ['09:00', '21:00'],
  },
  {
    value: 'three-times-daily',
    label: 'Three Times Daily',
    defaultTimes: ['09:00', '14:00', '21:00'],
  },
  {
    value: 'four-times-daily',
    label: 'Four Times Daily',
    defaultTimes: ['09:00', '13:00', '17:00', '21:00'],
  },
  {
    value: 'custom',
    label: 'Custom Schedule',
    defaultTimes: [],
  },
];
