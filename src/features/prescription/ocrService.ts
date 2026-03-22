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

const REQUEST_TIMEOUT_MS = 12000; // keep OCR responsive on flaky networks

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

      // Call OpenAI Vision API with lightweight retries for flaky networks
      const extractionResult = await this.retry(async (attempt) => {
        return this.callVisionAPI(base64Image, file.type, attempt);
      }, 2);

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
      reader.readAsDataURL(file);
    });
  }

  /**
   * Call OpenAI Vision API to extract prescription data
   */
  private async callVisionAPI(
    base64Image: string,
    mimeType: string,
    _attempt: number
  ): Promise<PrescriptionExtractionResult> {
    const systemPrompt = `You are Gemini 3 Pro Medical Vision, an expert clinical AI for Indian Healthcare. 
Your task is to extract prescription details with 100% accuracy and provide clinical reasoning.

CRITICAL RULES:
1. Identify INDIAN BRAND NAMES (e.g., Dolo-650, Augmentin-625, Pan-D).
2. Extract Doctor's Registration Number (e.g., Reg No: 12345) - essential for validity.
3. Infer the likely DIAGNOSIS based on the combination of medicines if not explicitly written.
4. Calculate duration from quantity (e.g., 10 tabs BD = 5 days).
5. Detect "Red Flags" (e.g., high dosage, pediatric warning).
6. Return purely valid JSON.`;

    const userPrompt = `Analyze this prescription image and return this EXACT structure:

{
  "status": "success" | "partial" | "failed",
  "confidence": "high" | "medium" | "low",
  "patient_profile": {
    "name": "string | null",
    "age": "number | null",
    "gender": "string | null",
    "weight": "string | null"
  },
  "doctor_details": {
    "name": "string | null",
    "qualification": "string | null",
    "reg_number": "string | null",
    "hospital": "string | null"
  },
  "clinical_reasoning_trace": {
    "step_1_extraction_validity": "Assessment of image clarity and handwriting legibility.",
    "step_2_diagnosis_inference": "Logical deduction of condition based on meds (e.g., Metformin + Glimepiride -> T2DM).",
    "step_3_safety_logic": "Analysis of potential risks (e.g., steroid duration).",
    "final_verdict_reasoning": "Summary of prescription safety and completeness."
  },
  "extracted_drugs": [
    {
      "drug_name_as_written": "string",
      "matched_inn_name": "string | null",
      "strength": "string | null",
      "dosage_form": "tablet | syrup | injection",
      "frequency": "string (e.g. 1-0-1)",
      "duration": "string",
      "instructions": "string",
      "type": "brand | generic"
    }
  ],
  "diagnosis_icd10": {
    "code": "string | null",
    "description": "string | null"
  },
  "risk_flags": [
    { "severity": "high | medium | low", "message": "string" }
  ]
}`;

    try {
      const response = await this.withTimeout<{
        choices: Array<{ message?: { content?: string } }>;
      }>(
        (openaiProxy.analyzeImage({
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
        }) as Promise<{ choices: Array<{ message?: { content?: string } }> }>),
        REQUEST_TIMEOUT_MS
      );

      const content = response.choices[0]?.message?.content;
      if (!content) {
        throw {
          code: 'API_ERROR',
          message: 'Empty response from OpenAI API',
        } as OCRError;
      }

      try {
        const result = this.parseJsonContent(content) as PrescriptionExtractionResult;
        return result;
      } catch (parseError) {
        // Malformed JSON from upstream; return partial with warning so UI can degrade gracefully
        return {
          status: 'partial',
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
            'OCR response was malformed; showing partial result',
            parseError instanceof Error ? parseError.message : 'Unknown parse error',
          ],
          raw_text: typeof content === 'string' ? content : '',
        };
      }

    } catch (error) {
      // Handle API errors
      const err = error as Error;
      const isTimeout = (err.message || '').toLowerCase().includes('timed out');
      // Let retry wrapper decide if we should attempt again
      throw {
        code: 'API_ERROR',
        message: `OpenAI API error: ${err.message || 'Unknown error'}`,
        details: error,
        retryable: !isTimeout,
      } as OCRError;
    }
  }

  /**
   * Post-process and validate extraction results
   */
  private postProcessResults(
    result: PrescriptionExtractionResult
  ): PrescriptionExtractionResult {
    result.warnings = result.warnings || [];

    const fallbackConfidence =
      result.confidence === 'high' ? 92 : result.confidence === 'medium' ? 78 : 60;

    // Validate required fields
    if (!result.extracted_drugs || !Array.isArray(result.extracted_drugs)) {
      result.extracted_drugs = [];
      result.status = 'failed';
      result.warnings.push('No drugs could be extracted from prescription');
    }

    // Normalize drug data
    result.extracted_drugs = result.extracted_drugs.map((drug) => ({
      ...drug,
      drug_name_as_written: drug.drug_name_as_written?.trim() || 'UNREADABLE',
      dose:
        drug.dose?.trim() ||
        ((drug as unknown as { strength?: string }).strength?.trim() ?? 'Not specified'),
      frequency: this.normalizeFrequency(drug.frequency),
      route: this.normalizeRoute(drug.route),
      prescriber_note:
        drug.prescriber_note?.trim() ||
        ((drug as unknown as { instructions?: string }).instructions?.trim() ?? null),
      confidence: Math.max(
        0,
        Math.min(100, typeof drug.confidence === 'number' ? drug.confidence : fallbackConfidence)
      ),
    }));

    // Calculate overall confidence
    if (result.extracted_drugs.length > 0) {
      const avgConfidence =
        result.extracted_drugs.reduce((sum, drug) => sum + drug.confidence, 0) /
        result.extracted_drugs.length;

      if (avgConfidence >= 90) result.confidence = 'high';
      else if (avgConfidence >= 70) result.confidence = 'medium';
      else result.confidence = 'low';
    } else {
      result.status = result.status === 'failed' ? 'failed' : 'partial';
      result.warnings.push('No structured data extracted; retake the photo with better lighting or focus');
    }

    return result;
  }

  /**
   * Add a timeout guard around slow API calls
   */
  private async withTimeout<T>(promise: Promise<T>, timeoutMs: number): Promise<T> {
    let timeoutHandle: number | undefined;

    const timeoutPromise = new Promise<never>((_, reject) => {
      timeoutHandle = setTimeout(() => {
        reject(new Error('OCR request timed out'));
      }, timeoutMs) as unknown as number;
    });

    try {
      return await Promise.race([promise, timeoutPromise]);
    } finally {
      if (timeoutHandle) {
        clearTimeout(timeoutHandle);
      }
    }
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
   * Best-effort JSON parsing including fenced markdown blocks
   */
  private parseJsonContent(content: string): unknown {
    const trimmed = content.trim();
    const fenceMatch = trimmed.match(/```json\s*([\s\S]*?)\s*```/i);
    const payload = fenceMatch?.[1] ?? trimmed;
    return JSON.parse(payload);
  }

  /**
   * Simple retry helper with exponential backoff
   */
  private async retry<T>(fn: (attempt: number) => Promise<T>, retries: number): Promise<T> {
    let lastError: unknown;
    for (let attempt = 1; attempt <= retries + 1; attempt++) {
      try {
        return await fn(attempt);
      } catch (error) {
        lastError = error;
        const err = error as { retryable?: boolean };
        const shouldRetry = err?.retryable !== false && attempt <= retries;
        if (!shouldRetry) {
          throw error;
        }
        const backoff = Math.min(1500 * attempt, 4000);
        await new Promise((resolve) => setTimeout(resolve, backoff));
      }
    }
    throw lastError as Error;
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
