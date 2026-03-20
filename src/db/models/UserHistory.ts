/**
 * User Prescription History Database Model
 * Tracks user's prescription history and recurring medicines
 */

export interface RecurringMedicine {
  medicineID: string;
  medicineName: string;
  dosage: string;
  frequency: string;
  startDate: string;
  endDate?: string; // If still ongoing, this is null
  prescriptionCount: number;
  lastTaken: string;
  nextDueDate?: string;
  notes?: string;
}

export interface FlaggedRisk {
  riskType: 'drug_interaction' | 'allergy' | 'pregnancy' | 'geriatric' | 'renal' | 'hepatic' | 'other';
  description: string;
  severity: 'low' | 'moderate' | 'high' | 'critical';
  involvedMedicines: string[];
  flaggedAt: string;
  resolved: boolean;
  resolutionNote?: string;
}

export interface UserPrescriptionHistory {
  userId: string;
  totalPrescriptions: number;
  prescriptionIDs: string[];
  
  // Recurring medicines user takes
  recurringMedicines: RecurringMedicine[];
  
  // All medicines ever taken (aggregated)
  medicineHistory: Array<{
    medicineID: string;
    medicineName: string;
    frequency: number; // How many times prescribed
    lastPrescribed: string;
  }>;
  
  // Risk flags
  flaggedRisks: FlaggedRisk[];
  resolvedRisks: FlaggedRisk[];
  
  // Allergies
  knownAllergies: string[];
  suspectedAllergies: string[];
  
  // Conditions
  chronicConditions: string[];
  
  // Summary stats
  uniqueMedicinesCount: number;
  lastPrescriptionDate: string;
  firstPrescriptionDate: string;
  
  created: string;
  lastUpdated: string;
}
