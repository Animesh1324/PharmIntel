/**
 * Prescription Database Model
 * Handles prescription scanning, OCR extraction, and AI analysis
 */

export interface ExtractedMedicine {
  medicineName: string;
  dosage: string;
  frequency: string;
  duration: string;
  quantity?: number;
  notes?: string;
  linkedMedicineID?: string; // Links to MedicineMaster
  confidence: number; // 0-100, OCR confidence score
}

export interface AIAnalysis {
  riskLevel: 'low' | 'medium' | 'high' | 'critical';
  interactions: Array<{
    drug1: string;
    drug2: string;
    severity: 'low' | 'moderate' | 'high';
    description: string;
  }>;
  allergiesWarning?: string[];
  duplicateMedicines?: string[];
  priceComparison?:Array<{
    medicine: string;
    alternatives: Array<{name: string; price: number}>;
  }>;
  recommendations?: string[];
  extractedSuccessfully: boolean;
  processingTime: number; // milliseconds
}

export interface Prescription {
  id: string; // Unique prescription ID
  userID: string;
  imageURL: string;
  imageUploadedAt: string;
  extractedMedicines: ExtractedMedicine[];
  doctorNotes?: string;
  doctorName?: string;
  hospitalName?: string;
  aiAnalysis: AIAnalysis;
  isValidated: boolean; // User confirmation of extraction
  validatedAt?: string;
  created: string;
  lastUpdated: string;
}
