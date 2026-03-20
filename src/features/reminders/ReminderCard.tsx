/**
 * ReminderCard Component
 * Displays a single medication reminder with controls
 */

import React from 'react';
import type { MedicationReminder } from './types';
import styles from './Reminders.module.css';

interface ReminderCardProps {
  reminder: MedicationReminder;
  onToggle: (id: string) => void;
  onEdit: (reminder: MedicationReminder) => void;
  onDelete: (id: string) => void;
}

export const ReminderCard: React.FC<ReminderCardProps> = ({
  reminder,
  onToggle,
  onEdit,
  onDelete,
}) => {
  const formatDate = (dateStr: string) => {
    return new Date(dateStr).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  };

  const getFrequencyLabel = (frequency: MedicationReminder['frequency']) => {
    const labels: Record<MedicationReminder['frequency'], string> = {
      'once-daily': 'Once Daily',
      'twice-daily': 'Twice Daily',
      'three-times-daily': '3x Daily',
      'four-times-daily': '4x Daily',
      'custom': 'Custom',
    };
    return labels[frequency];
  };

  const handleDelete = () => {
    if (window.confirm(`Are you sure you want to delete the reminder for ${reminder.drugName}?`)) {
      onDelete(reminder.id);
    }
  };

  return (
    <div className={`${styles['reminderCard']} ${!reminder.enabled ? styles['inactive'] : ''}`}>
      <div className={styles['cardHeader']}>
        <div className={styles['cardTitle']}>
          <h3>{reminder.drugName}</h3>
          <span className={styles['dose']}>{reminder.dose}</span>
        </div>
        
        <label className={styles['toggleSwitch']}>
          <input
            type="checkbox"
            checked={reminder.enabled}
            onChange={() => onToggle(reminder.id)}
          />
          <span className={styles['toggleSlider']}></span>
        </label>
      </div>

      <div className={styles['cardBody']}>
        <div className={styles['frequency']}>
          <span className={styles['label']}>Frequency:</span>
          <span className={styles['value']}>{getFrequencyLabel(reminder.frequency)}</span>
        </div>

        <div className={styles['times']}>
          <span className={styles['label']}>Times:</span>
          <div className={styles['timeList']}>
            {reminder.times.map((time, index) => (
              <span key={index} className={styles['timeChip']}>
                {time}
              </span>
            ))}
          </div>
        </div>

        <div className={styles['dateRange']}>
          <span className={styles['label']}>Duration:</span>
          <span className={styles['value']}>
            {formatDate(reminder.startDate)}
            {reminder.endDate && ` - ${formatDate(reminder.endDate)}`}
          </span>
        </div>

        {reminder.notes && (
          <div className={styles['notes']}>
            <span className={styles['label']}>Notes:</span>
            <p className={styles['notesText']}>{reminder.notes}</p>
          </div>
        )}
      </div>

      <div className={styles['cardFooter']}>
        <button
          className={`${styles['btn']} ${styles['btnEdit']}`}
          onClick={() => onEdit(reminder)}
        >
          ✏️ Edit
        </button>
        <button
          className={`${styles['btn']} ${styles['btnDelete']}`}
          onClick={handleDelete}
        >
          🗑️ Delete
        </button>
      </div>

      {!reminder.enabled && (
        <div className={styles['inactiveOverlay']}>
          <span>Inactive</span>
        </div>
      )}
    </div>
  );
};
