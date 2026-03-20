/**
 * Prescription OCR Service
 * Uses OpenAI GPT-4o Vision API to extract prescription data from images/PDFs
 * 
 * Features:
 * - Extracts drug names, doses, frequencies, routes
 * - Handles handwritten and printed prescriptions
 * - Provides confidence scores
 * - Matches against database when possible
 */

import { openaiProxy } from '../../services/openaiProxy';
import type {
  PrescriptionExtractionResult,
  OCRServiceConfig,
  OCRError
} from './types/ocrTypes';

const DEFAULT_CONFIG: Partial<OCRServiceConfig> = {
  model: 'gpt-4o',
  maxTokens: 2000,
  temperature: 0.1, // Low temperature for more deterministic results
};

/**
 * OCR Service for prescription extraction
 * Now uses secure backend proxy instead of client-side API key
 */
export class PrescriptionOCRService {
  private config: OCRServiceConfig;

  constructor(config: OCRServiceConfig) {
    this.config = { ...DEFAULT_CONFIG, ...config };
    // No longer initializing OpenAI client - using proxy instead
  }

  /**
   * Extract prescription data from an image or PDF file
   */
  async extractPrescription(file: File): Promise<PrescriptionExtractionResult> {
    try {
      // Validate file
      this.validateFile(file);

      // Convert file to base64
      const base64Image = await this.fileToBase64(file);

      // Call OpenAI Vision API
      const extractionResult = await this.callVisionAPI(base64Image, file.type);

    /* eslint-disable @typescript-eslint/no-explicit-any */
      // Post-process and validate results
      return this.postProcessResults(extractionResult);

    } catch (error) {
      return this.handleError(error);
    }
  }

  /**
   * Validate file type and size
   */
  private validateFile(file: File): void {
    const allowedTypes = ['image/jpeg', 'image/png', 'image/jpg', 'image/webp'];
    const maxSize = 20 * 1024 * 1024; // 20MB

    if (!allowedTypes.includes(file.type)) {
      throw {
        code: 'INVALID_FILE',
        message: `Unsupported file type: ${file.type}. Supported types: JPEG, PNG, WEBP`,
      } as OCRError;
    }

    if (file.size > maxSize) {
      throw {
        code: 'INVALID_FILE',
        message: `File size exceeds 20MB limit. Current size: ${(file.size / 1024 / 1024).toFixed(2)}MB`,
      } as OCRError;
    }
  }

  /**
   * Convert File to base64 string
   */
  private async fileToBase64(file: File): Promise<string> {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = () => {
        const result = reader.result as string;
        if (!result) {
          reject(new Error('Failed to read file'));
          return;
        }
        // Remove data URL prefix (data:image/jpeg;base64,)
        const base64 = result.split(',')[1];
        if (!base64) {
          reject(new Error('Invalid file data'));
          return;
        }
        resolve(base64);
      };
      reader.onerror = (error) => reject(error);
    });
  }

  /**
   * Call OpenAI Vision API to extract prescription data
   */
  private async callVisionAPI(
    base64Image: string,
    mimeType: string
  ): Promise<PrescriptionExtractionResult> {
    const systemPrompt = `You are a medical prescription OCR system. Extract ALL drug information from the prescription image with high accuracy.

CRITICAL RULES:
1. NEVER guess or make up drug names. If you cannot read a drug name clearly, mark it as "UNREADABLE".
2. Extract EXACTLY what is written - do not correct or interpret.
  3. For each drug, extract: name, dose, frequency, route, duration, and any special notes.
  4. Also extract prescriber, patient, Rx number, date written, and pharmacy if visible.
  5. If text is skewed, noisy, or low contrast, still attempt recovery and include warnings about quality.
4. Provide confidence scores (0-100) for each drug based on image clarity.
5. Return ONLY valid JSON in the exact format specified.

Common abbreviations:
- QD = once daily, BID = twice daily, TID = three times daily, QID = four times daily
- PRN = as needed, HS = at bedtime, AC = before meals, PC = after meals
- PO = by mouth, IV = intravenous, IM = intramuscular, SC = subcutaneous
- Tab = tablet, Cap = capsule, Syr = syrup, Susp = suspension`;

    const userPrompt = `Extract all drugs and prescription details from this image. Return the data in this EXACT JSON format:

{
  "status": "success" | "partial" | "failed",
  "confidence": "high" | "medium" | "low",
  "unreadable_fields": ["field1", "field2"],
  "extracted_drugs": [
    {
      "drug_name_as_written": "exact drug name from prescription",
      "matched_inn_name": null,
      "matched_drug_id": null,
      "dose": "5mg",
      "frequency": "BID",
      "route": "oral",
      "duration": "30 days",
      "prescriber_note": "take with food",
      "confidence": 95
    }
  ],
  "metadata": {
    "prescriber_name": "Dr. Name",
    "rx_number": "RX-12345",
    "date_written": "2024-01-15",
    "patient_name": "Patient Name",
    "pharmacy_name": "Pharmacy Name"
  },
  "warnings": [],
  "raw_text": "all extracted text"
}

Rules:
- Set status to "success" if all drugs extracted, "partial" if some unclear, "failed" if nothing readable
- Set confidence to "high" (>90% readable), "medium" (70-90%), or "low" (<70%)
- List any unreadable fields in unreadable_fields array
- For each drug, provide confidence score 0-100
- If a field is not visible/readable, use null
- Include any warnings about prescription quality or unclear text (e.g., skew, noise, faint ink)`;

    try {
      const response = await openaiProxy.analyzeImage({
        model: this.config.model!,
        messages: [
          { role: 'system', content: systemPrompt },
          {
            role: 'user',
            content: [
              { type: 'text', text: userPrompt },
              {
                type: 'image_url',
                image_url: {
                  url: `data:${mimeType};base64,${base64Image}`,
                },
              },
            ],
          },
        ],
        max_tokens: this.config.maxTokens,
      }) as any;

      const content = response.choices[0]?.message?.content;
      if (!content) {
        throw {
          code: 'API_ERROR',
          message: 'Empty response from OpenAI API',
        } as OCRError;
      }

      const result = JSON.parse(content) as PrescriptionExtractionResult;
      return result;

    } catch (error) {
      // Handle API errors
      const err = error as Error;
      throw {
        code: 'API_ERROR',
        message: `OpenAI API error: ${err.message || 'Unknown error'}`,
        details: error,
      } as OCRError;
    }
  }

  /**
   * Post-process and validate extraction results
   */
  private postProcessResults(
    result: PrescriptionExtractionResult
  ): PrescriptionExtractionResult {
    // Validate required fields
    if (!result.extracted_drugs || !Array.isArray(result.extracted_drugs)) {
      result.extracted_drugs = [];
      result.status = 'failed';
      result.warnings = result.warnings || [];
      result.warnings.push('No drugs could be extracted from prescription');
    }

    // Normalize drug data
    result.extracted_drugs = result.extracted_drugs.map((drug) => ({
      ...drug,
      drug_name_as_written: drug.drug_name_as_written?.trim() || 'UNREADABLE',
      dose: drug.dose?.trim() || 'Not specified',
      frequency: this.normalizeFrequency(drug.frequency),
      route: this.normalizeRoute(drug.route),
      confidence: Math.max(0, Math.min(100, drug.confidence || 0)),
    }));

    // Calculate overall confidence
    if (result.extracted_drugs.length > 0) {
      const avgConfidence =
        result.extracted_drugs.reduce((sum, drug) => sum + drug.confidence, 0) /
        result.extracted_drugs.length;

      if (avgConfidence >= 90) result.confidence = 'high';
      else if (avgConfidence >= 70) result.confidence = 'medium';
      else result.confidence = 'low';
    }

    return result;
  }

  /**
   * Normalize frequency abbreviations
   */
  private normalizeFrequency(frequency: string | null): string {
    if (!frequency) return 'Not specified';
    
    const freq = frequency.trim().toUpperCase();
    const normalizations: Record<string, string> = {
      'ONCE DAILY': 'QD',
      'TWICE DAILY': 'BID',
      'THREE TIMES DAILY': 'TID',
      'FOUR TIMES DAILY': 'QID',
      'EVERY DAY': 'QD',
      'DAILY': 'QD',
    };

    return normalizations[freq] || frequency.trim();
  }

  /**
   * Normalize route of administration
   */
  private normalizeRoute(route: string | null): string {
    if (!route) return 'oral'; // Default to oral if not specified
    
    const r = route.trim().toLowerCase();
    const normalizations: Record<string, string> = {
      'by mouth': 'oral',
      'po': 'oral',
      'mouth': 'oral',
      'iv': 'intravenous',
      'im': 'intramuscular',
      'sc': 'subcutaneous',
      'sq': 'subcutaneous',
      'subq': 'subcutaneous',
    };

    return normalizations[r] || route.trim().toLowerCase();
  }

  /**
   * Handle errors and return structured error result
   */
  private handleError(error: unknown): PrescriptionExtractionResult {
    const ocrError = error as OCRError;
    
    return {
      status: 'failed',
      confidence: 'low',
      unreadable_fields: ['all'],
      extracted_drugs: [],
      metadata: {
        prescriber_name: null,
        rx_number: null,
        date_written: null,
        patient_name: null,
        pharmacy_name: null,
      },
      warnings: [
        `Extraction failed: ${ocrError.message || 'Unknown error'}`,
        'Please ensure the image is clear and try again',
      ],
    };
  }
}

/**
 * Factory function to create OCR service instance
 */
export function createOCRService(apiKey?: string): PrescriptionOCRService {
  const key = apiKey || import.meta.env['VITE_OPENAI_API_KEY'] || 'proxy-mode';

  return new PrescriptionOCRService({ apiKey: key });
}

/**
 * Convenience function for one-off prescription extraction
 */
export async function extractPrescriptionData(
  file: File,
  apiKey?: string
): Promise<PrescriptionExtractionResult> {
  const service = createOCRService(apiKey);
  return service.extractPrescription(file);
}
