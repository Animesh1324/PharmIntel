/**
 * Prescription to Reminder Converter
 * Converts prescription analysis results into medication reminder suggestions
 */

import type { PrescriptionAnalysisReport } from '../prescription/types/analysisTypes';
import type { MedicationReminder } from '../reminders/types';

// Define ExtractedDrug type inline since it's not exported
interface ExtractedDrug {
  drug_name_as_written: string;
  matched_inn_name: string | null;
  matched_drug_id: number | null;
  dose: string | null;
  frequency: string | null;
  route: string | null;
  duration: string | null;
  prescriber_note: string | null;
}

/**
 * Parse frequency from prescription sig instructions
 */
function parseFrequency(sigInstructions: string | null): MedicationReminder['frequency'] {
  if (!sigInstructions) return 'once-daily';
  
  const sig = sigInstructions.toLowerCase();
  
  if (sig.includes('qd') || sig.includes('once daily') || sig.includes('once a day')) {
    return 'once-daily';
  }
  if (sig.includes('bid') || sig.includes('twice daily') || sig.includes('twice a day') || sig.includes('2 times')) {
    return 'twice-daily';
  }
  if (sig.includes('tid') || sig.includes('three times') || sig.includes('3 times')) {
    return 'three-times-daily';
  }
  if (sig.includes('qid') || sig.includes('four times') || sig.includes('4 times')) {
    return 'four-times-daily';
  }
  
  return 'once-daily'; // Default
}

/**
 * Parse notes from sig instructions
 */
function parseNotes(sigInstructions: string | null): string {
  if (!sigInstructions) return '';
  
  const sig = sigInstructions.toLowerCase();
  const notes: string[] = [];
  
  if (sig.includes('with food') || sig.includes('with meal')) {
    notes.push('Take with food');
  }
  if (sig.includes('without food') || sig.includes('empty stomach')) {
    notes.push('Take on empty stomach');
  }
  if (sig.includes('at bedtime') || sig.includes('before bed')) {
    notes.push('Take at bedtime');
  }
  if (sig.includes('in the morning')) {
    notes.push('Take in the morning');
  }
  if (sig.includes('with water')) {
    notes.push('Take with water');
  }
  if (sig.includes('do not crush')) {
    notes.push('Do not crush or chew');
  }
  
  return notes.join('. ');
}

/**
 * Parse duration to get end date
 */
function parseEndDate(duration: string | null | undefined, startDate: string | undefined): string | undefined {
  if (!duration || !startDate) return undefined;
  
  const match = duration.match(/(\d+)\s*(day|week|month)/i);
  if (!match || !match[1] || !match[2]) return undefined;
  
  const amount = parseInt(match[1], 10);
  const unit = match[2].toLowerCase();
  
  const start = new Date(startDate);
  
  if (unit === 'day') {
    start.setDate(start.getDate() + amount);
  } else if (unit === 'week') {
    start.setDate(start.getDate() + (amount * 7));
  } else if (unit === 'month') {
    start.setMonth(start.getMonth() + amount);
  }
  
  return start.toISOString().split('T')[0];
}

/**
 * Convert a single extracted drug to a reminder suggestion
 */
export function drugToReminderSuggestion(
  drug: ExtractedDrug,
  prescriptionId?: string
): Omit<MedicationReminder, 'id'> {
  const frequency = parseFrequency(drug.frequency);
  const notes = parseNotes(drug.frequency);
  const startDate = new Date().toISOString().split('T')[0];
  const endDate = startDate ? parseEndDate(drug.duration, startDate) : undefined;
  
  // Get default times based on frequency
  let defaultTimes: string[];
  switch (frequency) {
    case 'once-daily':
      defaultTimes = ['09:00'];
      break;
    case 'twice-daily':
      defaultTimes = ['09:00', '21:00'];
      break;
    case 'three-times-daily':
      defaultTimes = ['09:00', '14:00', '21:00'];
      break;
    case 'four-times-daily':
      defaultTimes = ['09:00', '13:00', '17:00', '21:00'];
      break;
    default:
      defaultTimes = ['09:00'];
  }
  
  return {
    drugName: drug.drug_name_as_written,
    dose: drug.dose || '',
    frequency,
    times: defaultTimes,
    startDate: startDate || '',
    endDate,
    notes: notes || undefined,
    enabled: true,
    prescriptionId,
  };
}

/**
 * Convert prescription analysis report to reminder suggestions
 */
export function prescriptionToReminderSuggestions(
  report: PrescriptionAnalysisReport
): Array<Omit<MedicationReminder, 'id'>> {
  const { prescription_extraction } = report;
  
  if (prescription_extraction.status !== 'success') {
    return [];
  }
  
  return prescription_extraction.extracted_drugs.map(drug =>
    drugToReminderSuggestion(drug)
  );
}

/**
 * Generate summary text for reminder suggestion
 */
export function getReminderSuggestionSummary(
  suggestions: Array<Omit<MedicationReminder, 'id'>>
): string {
  if (suggestions.length === 0) {
    return 'No reminders to create';
  }
  
  const firstSuggestion = suggestions[0];
  if (!firstSuggestion) {
    return 'No reminders to create';
  }
  
  if (suggestions.length === 1) {
    return `Create reminder for ${firstSuggestion.drugName} (${firstSuggestion.dose}) - ${firstSuggestion.frequency}`;
  }
  
  return `Create ${suggestions.length} medication reminders`;
}

/**
 * Check if a reminder already exists for a drug
 */
export function reminderExistsForDrug(
  drugName: string,
  existingReminders: MedicationReminder[]
): boolean {
  return existingReminders.some(
    r => r.drugName.toLowerCase() === drugName.toLowerCase()
  );
}

/**
 * Filter out reminders that already exist
 */
export function filterNewReminderSuggestions(
  suggestions: Array<Omit<MedicationReminder, 'id'>>,
  existingReminders: MedicationReminder[]
): Array<Omit<MedicationReminder, 'id'>> {
  return suggestions.filter(
    s => !reminderExistsForDrug(s.drugName, existingReminders)
  );
}
