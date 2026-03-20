/**
 * User Profile & Health Flags Database Model
 * User demographic, health conditions, and personal medical history
 */

export interface HealthFlag {
  condition: string;
  diagnosedDate?: string;
  severity: 'mild' | 'moderate' | 'severe';
  onMedication: boolean;
  currentMedicines?: string[];
}

export interface UserProfile {
  id: string;
  email: string;
  phone: string;
  
  // Personal Information
  firstName: string;
  lastName: string;
  dateOfBirth: string;
  gender: 'male' | 'female' | 'other' | 'prefer_not_to_say';
  
  // Medical Profile
  bloodType?: string;
  height?: number; // cm
  weight?: number; // kg
  bmi?: number; // Calculated
  
  // Health Conditions
  chronicConditions: HealthFlag[];
  allergies: string[];
  previousSurgeries?: Array<{
    surgery: string;
    date: string;
    outcome: string;
  }>;
  
  // Lifestyle
  alcoholConsumption: 'none' | 'occasional' | 'regular' | 'heavy';
  smokingStatus: 'never' | 'former' | 'current';
  exerciseFrequency: 'sedentary' | 'light' | 'moderate' | 'vigorous';
  
  // Reproductive Health
  pregnancyStatus?: 'not_pregnant' | 'pregnant' | 'lactating';
  pregnancyWeek?: number;
  
  // Medication Sensitivities
  knownSideEffectHistory?: Array<{
    medicine: string;
    sideEffect: string;
    severity: 'mild' | 'moderate' | 'severe';
  }>;
  
  // Preferences
  preferredLanguage: string;
  preferredUnits: 'metric' | 'imperial';
  receiveNotifications: boolean;
  emergencyContact?: {
    name: string;
    relation: string;
    phone: string;
  };
  
  // Account Status
  created: string;
  lastUpdated: string;
  lastLogin?: string;
  isActive: boolean;
  verified: boolean;
}
