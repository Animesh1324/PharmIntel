import { useState } from 'react';
import { extractPrescriptionData } from '../ocrService';
import type { PrescriptionExtractionResult } from '../types/ocrTypes';

/**
 * Hook to perform OCR extraction for prescription images.
 */
export function useOCRExtraction() {
  const [isExtracting, setIsExtracting] = useState(false);
  const [result, setResult] = useState<PrescriptionExtractionResult | null>(null);
  const [error, setError] = useState<Error | null>(null);

  const extractPrescription = async (file: File) => {
    setIsExtracting(true);
    setError(null);
    setResult(null);

    try {
      const extractionResult = await extractPrescriptionData(file);
      setResult(extractionResult);
      return extractionResult;
    } catch (err) {
      const error = err as Error;
      setError(error);
      throw error;
    } finally {
      setIsExtracting(false);
    }
  };

  const reset = () => {
    setIsExtracting(false);
    setResult(null);
    setError(null);
  };

  return {
    isExtracting,
    result,
    error,
    extractPrescription,
    reset,
  };
}
