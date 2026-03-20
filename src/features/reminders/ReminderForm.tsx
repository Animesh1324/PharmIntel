/**
 * ReminderForm Component
 * Form for adding or editing medication reminders
 */

import React, { useState, useEffect } from 'react';
import type { MedicationReminder } from './types';
import { FREQUENCY_OPTIONS } from './types';
import styles from './Reminders.module.css';

interface ReminderFormProps {
  reminder?: MedicationReminder;
  onSave: (reminder: Omit<MedicationReminder, 'id'> | MedicationReminder) => void;
  onCancel: () => void;
}

export const ReminderForm: React.FC<ReminderFormProps> = ({
  reminder,
  onSave,
  onCancel,
}) => {
  const [formData, setFormData] = useState<Omit<MedicationReminder, 'id'>>({
    drugName: '',
    dose: '',
    frequency: 'once-daily',
    times: ['09:00'],
    startDate: new Date().toISOString().split('T')[0] || '',
    endDate: '',
    notes: '',
    enabled: true,
  });

  const [customTimeInput, setCustomTimeInput] = useState('09:00');

  useEffect(() => {
    if (reminder) {
      setFormData({
        drugName: reminder.drugName,
        dose: reminder.dose,
        frequency: reminder.frequency,
        times: reminder.times,
        startDate: reminder.startDate,
        endDate: reminder.endDate || '',
        notes: reminder.notes || '',
        enabled: reminder.enabled,
      });
    }
  }, [reminder]);

  const handleInputChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>
  ) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleFrequencyChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const frequency = e.target.value as MedicationReminder['frequency'];
    const option = FREQUENCY_OPTIONS.find(opt => opt.value === frequency);
    
    setFormData(prev => ({
      ...prev,
      frequency,
      times: option?.defaultTimes || [],
    }));
  };

  const addCustomTime = () => {
    if (customTimeInput && !formData.times.includes(customTimeInput)) {
      setFormData(prev => ({
        ...prev,
        times: [...prev.times, customTimeInput].sort(),
      }));
      setCustomTimeInput('09:00');
    }
  };

  const removeTime = (timeToRemove: string) => {
    setFormData(prev => ({
      ...prev,
      times: prev.times.filter(t => t !== timeToRemove),
    }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    // Validation
    if (!formData.drugName.trim()) {
      alert('Please enter a drug name');
      return;
    }

    if (!formData.dose.trim()) {
      alert('Please enter a dose');
      return;
    }

    if (formData.times.length === 0) {
      alert('Please add at least one reminder time');
      return;
    }

    if (formData.endDate && formData.endDate < formData.startDate) {
      alert('End date must be after start date');
      return;
    }

    if (reminder) {
      onSave({ ...formData, id: reminder.id } as MedicationReminder);
    } else {
      onSave(formData);
    }
  };

  return (
    <form className={styles['reminderForm']} onSubmit={handleSubmit}>
      <h2>{reminder ? 'Edit Reminder' : 'Add New Reminder'}</h2>

      <div className={styles['formGrid']}>
        <div className={styles['formGroup']}>
          <label htmlFor="drugName">Drug Name *</label>
          <input
            type="text"
            id="drugName"
            name="drugName"
            value={formData.drugName}
            onChange={handleInputChange}
            placeholder="e.g., Aspirin"
            required
          />
        </div>

        <div className={styles['formGroup']}>
          <label htmlFor="dose">Dose *</label>
          <input
            type="text"
            id="dose"
            name="dose"
            value={formData.dose}
            onChange={handleInputChange}
            placeholder="e.g., 100mg"
            required
          />
        </div>

        <div className={styles['formGroup']}>
          <label htmlFor="frequency">Frequency *</label>
          <select
            id="frequency"
            name="frequency"
            value={formData.frequency}
            onChange={handleFrequencyChange}
          >
            {FREQUENCY_OPTIONS.map(option => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </div>

        <div className={styles['formGroup']}>
          <label htmlFor="startDate">Start Date *</label>
          <input
            type="date"
            id="startDate"
            name="startDate"
            value={formData.startDate}
            onChange={handleInputChange}
            required
          />
        </div>

        <div className={styles['formGroup']}>
          <label htmlFor="endDate">End Date (Optional)</label>
          <input
            type="date"
            id="endDate"
            name="endDate"
            value={formData.endDate}
            onChange={handleInputChange}
            min={formData.startDate}
          />
        </div>
      </div>

      <div className={styles['formGroup']}>
        <label>Reminder Times *</label>
        <div className={styles['timesSection']}>
          <div className={styles['timesList']}>
            {formData.times.map((time, index) => (
              <div key={index} className={styles['timeItem']}>
                <span>{time}</span>
                {formData.frequency === 'custom' && (
                  <button
                    type="button"
                    className={styles['removeTimeBtn']}
                    onClick={() => removeTime(time)}
                  >
                    ✕
                  </button>
                )}
              </div>
            ))}
            {formData.times.length === 0 && (
              <p className={styles['noTimes']}>No times added yet</p>
            )}
          </div>

          {formData.frequency === 'custom' && (
            <div className={styles['addTimeSection']}>
              <input
                type="time"
                value={customTimeInput}
                onChange={e => setCustomTimeInput(e.target.value)}
                className={styles['timeInput']}
              />
              <button
                type="button"
                className={styles['addTimeBtn']}
                onClick={addCustomTime}
              >
                + Add Time
              </button>
            </div>
          )}
        </div>
      </div>

      <div className={styles['formGroup']}>
        <label htmlFor="notes">Notes (Optional)</label>
        <textarea
          id="notes"
          name="notes"
          value={formData.notes}
          onChange={handleInputChange}
          placeholder="e.g., Take with food, Avoid alcohol"
          rows={3}
        />
      </div>

      <div className={styles['formGroup']}>
        <label className={styles['checkboxLabel']}>
          <input
            type="checkbox"
            name="enabled"
            checked={formData.enabled}
            onChange={e => setFormData(prev => ({ ...prev, enabled: e.target.checked }))}
          />
          <span>Enable reminder immediately</span>
        </label>
      </div>

      <div className={styles['formActions']}>
        <button type="button" className={styles['btnCancel']} onClick={onCancel}>
          Cancel
        </button>
        <button type="submit" className={styles['btnSave']}>
          {reminder ? 'Update Reminder' : 'Add Reminder'}
        </button>
      </div>
    </form>
  );
};
