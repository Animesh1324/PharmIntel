/**
 * Reminder Suggestions Component
 * Shows suggested reminders from prescription analysis
 */

import { useState } from 'react';
import { logger } from '../../utils/logger';
import type { MedicationReminder } from '../reminders/types';
import { reminderService } from '../reminders/reminderService';
import styles from './ReminderSuggestions.module.css';

interface ReminderSuggestion extends Omit<MedicationReminder, 'id'> {
  selected: boolean;
}

interface ReminderSuggestionsProps {
  suggestions: Array<Omit<MedicationReminder, 'id'>>;
  onClose: () => void;
  onCreateReminders: (count: number) => void;
}

export default function ReminderSuggestions({
  suggestions: initialSuggestions,
  onClose,
  onCreateReminders,
}: ReminderSuggestionsProps) {
  const [suggestions, setSuggestions] = useState<ReminderSuggestion[]>(
    initialSuggestions.map(s => ({ ...s, selected: true }))
  );
  const [creating, setCreating] = useState(false);

  const handleToggle = (index: number) => {
    setSuggestions(prev =>
      prev.map((s, i) => (i === index ? { ...s, selected: !s.selected } : s))
    );
  };

  const handleEditTime = (index: number, timeIndex: number, newTime: string) => {
    setSuggestions(prev =>
      prev.map((s, i) =>
        i === index
          ? {
              ...s,
              times: s.times.map((t, ti) => (ti === timeIndex ? newTime : t)),
            }
          : s
      )
    );
  };

  const handleCreate = () => {
    setCreating(true);
    const selected = suggestions.filter(s => s.selected);
    
    try {
      selected.forEach(suggestion => {
        const { selected: _selected, ...reminderData } = suggestion;
        reminderService.addReminder(reminderData);
      });
      
      onCreateReminders(selected.length);
      onClose();
    } catch (error) {
      logger.error('Error creating reminders:', { error });
      alert('Failed to create reminders. Please try again.');
    } finally {
      setCreating(false);
    }
  };

  const selectedCount = suggestions.filter(s => s.selected).length;

  return (
    <div className={styles['modal-overlay']} onClick={onClose}>
      <div className={styles['modal-content']} onClick={e => e.stopPropagation()}>
        <div className={styles['modal-header']}>
          <h2>💊 Set Up Medication Reminders</h2>
          <p className={styles['subtitle']}>
            We found {suggestions.length} medication{suggestions.length !== 1 ? 's' : ''} from your prescription.
            Select which ones you'd like reminders for.
          </p>
        </div>

        <div className={styles['suggestions-list']}>
          {suggestions.map((suggestion, index) => (
            <div
              key={index}
              className={`${styles['suggestion-card']} ${
                !suggestion.selected ? styles['suggestion-card-disabled'] : ''
              }`}
            >
              <div className={styles['card-header']}>
                <label className={styles['checkbox-label']}>
                  <input
                    type="checkbox"
                    checked={suggestion.selected}
                    onChange={() => handleToggle(index)}
                  />
                  <div className={styles['drug-info']}>
                    <h3>{suggestion.drugName}</h3>
                    <p className={styles['dose']}>{suggestion.dose}</p>
                  </div>
                </label>
              </div>

              {suggestion.selected && (
                <>
                  <div className={styles['times-section']}>
                    <div className={styles['section-label']}>⏰ Reminder Times:</div>
                    <div className={styles['times-grid']}>
                      {suggestion.times.map((time, timeIndex) => (
                        <input
                          key={timeIndex}
                          type="time"
                          value={time}
                          onChange={e =>
                            handleEditTime(index, timeIndex, e.target.value)
                          }
                          aria-label={`Reminder time ${timeIndex + 1} for ${suggestion.drugName}`}
                          className={styles['time-input']}
                        />
                      ))}
                    </div>
                  </div>

                  {suggestion.notes && (
                    <div className={styles['notes-section']}>
                      <div className={styles['section-label']}>📝 Notes:</div>
                      <p>{suggestion.notes}</p>
                    </div>
                  )}

                  <div className={styles['duration-section']}>
                    <div className={styles['duration-item']}>
                      <span className={styles['duration-label']}>Start:</span>
                      <span>{new Date(suggestion.startDate).toLocaleDateString()}</span>
                    </div>
                    {suggestion.endDate && (
                      <div className={styles['duration-item']}>
                        <span className={styles['duration-label']}>End:</span>
                        <span>
                          {new Date(suggestion.endDate).toLocaleDateString()}
                        </span>
                      </div>
                    )}
                  </div>
                </>
              )}
            </div>
          ))}
        </div>

        <div className={styles['modal-footer']}>
          <div className={styles['footer-info']}>
            {selectedCount} of {suggestions.length} selected
          </div>
          <div className={styles['footer-actions']}>
            <button
              className={styles['btn-cancel']}
              onClick={onClose}
              disabled={creating}
            >
              Skip for Now
            </button>
            <button
              className={styles['btn-create']}
              onClick={handleCreate}
              disabled={selectedCount === 0 || creating}
            >
              {creating ? 'Creating...' : `Create ${selectedCount} Reminder${selectedCount !== 1 ? 's' : ''}`}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
