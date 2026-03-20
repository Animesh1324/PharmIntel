/**
 * Prescription OCR Service Types
 * Defines the structure for extracted prescription data
 */

export interface ExtractedDrug {
  /** Drug name as written on prescription (may include brand or generic name) */
  drug_name_as_written: string;
  
  /** INN (International Nonproprietary Name) if matched to database */
  matched_inn_name: string | null;
  
  /** Drug ID from medicine_master table if matched */
  matched_drug_id: number | null;
  
  /** Dose with unit (e.g., "5mg", "10ml", "500mcg") */
  dose: string;
  
  /** Frequency (e.g., "QD", "BID", "TID", "QID", "PRN") */
  frequency: string;
  
  /** Route of administration (e.g., "oral", "intravenous", "topical") */
  route: string;
  
  /** Duration if specified (e.g., "30 days", "14 days", "until finished") */
  duration: string | null;
  
  /** Any special instructions from prescriber */
  prescriber_note: string | null;
  
  /** OCR confidence score 0-100 */
  confidence: number;
}

export interface PrescriptionMetadata {
  /** Prescriber name if visible */
  prescriber_name: string | null;
  
  /** Prescription number if visible */
  rx_number: string | null;
  
  /** Date written if visible */
  date_written: string | null;
  
  /** Patient name if visible (for verification) */
  patient_name: string | null;
  
  /** Pharmacy name if visible */
  pharmacy_name: string | null;
}

export interface PrescriptionExtractionResult {
  /** Overall extraction status */
  status: 'success' | 'partial' | 'failed';
  
  /** Overall confidence level */
  confidence: 'high' | 'medium' | 'low';
  
  /** List of fields that could not be read */
  unreadable_fields: string[];
  
  /** All drugs extracted from the prescription */
  extracted_drugs: ExtractedDrug[];
  
  /** Additional prescription metadata */
  metadata: PrescriptionMetadata;
  
  /** Any warnings or notes from OCR process */
  warnings: string[];
  
  /** Raw text extracted (for debugging) */
  raw_text?: string;
}

export interface OCRServiceConfig {
  /** OpenAI API key */
  apiKey: string;
  
  /** Model to use (gpt-4o recommended for vision) */
  model?: string;
  
  /** Max tokens for response */
  maxTokens?: number;
  
  /** Temperature (0-1, lower = more deterministic) */
  temperature?: number;
}

export interface OCRError {
  code: 'INVALID_FILE' | 'API_ERROR' | 'PARSE_ERROR' | 'NETWORK_ERROR';
  message: string;
  details?: unknown;
}
