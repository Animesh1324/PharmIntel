// Gemini 3 Pro - Enhanced OCR Service
// Handles: Preprocessing -> OCR -> Structured Extraction -> Confidence Scoring

export interface OCRResult {
  rawText: string;
  confidence: number;
  extractedData: {
    patientName?: string;
    doctorName?: string;
    doctorRegNo?: string;
    patientAge?: number;
    diagnosis?: string[];
    date?: string;
    medicines: Array<{
      name: string;
      dosage: string;
      frequency: string;
      duration: string;
      instructions: string;
    }>;
  };
}

export class PharmaOCRService {
  private static instance: PharmaOCRService;
  
  private constructor() {}

  public static getInstance(): PharmaOCRService {
    if (!PharmaOCRService.instance) {
      PharmaOCRService.instance = new PharmaOCRService();
    }
    return PharmaOCRService.instance;
  }

  /**
   * Primary entry point for Prescription Analysis
   * Uses Gemini 3 Pro vision capabilities via proxy
   */
  public async analyzePrescription(imageBase64: string): Promise<OCRResult> {
    try {
      // 1. Pre-process image (Contrast enhancement, etc. - mocked for now)
      const processedImage = await this.preprocessImage(imageBase64);

      // 2. Call AI Vision Model
      const completion = await this.callVisionModel(processedImage);
      
      // 3. Parse & Validate
      return this.parseAIResponse(completion);
    } catch (error) {
      console.error('OCR Service Failed:', error);
      throw new Error('Failed to analyze prescription. Please try a clearer image.', {
        cause: error,
      });
    }
  }

  private async preprocessImage(base64: string): Promise<string> {
    // TODO: Implement actual canvas-based contrast enhancement here
    // For now, return raw to save latency
    return base64;
  }

  private async callVisionModel(imageBase64: string): Promise<string> {
    void imageBase64;
    // This would connect to your backend or OpenAI Proxy
    // Simulating a structured response for development if API is not set
    
    // In production, this calls:
    // await openai.chat.completions.create({ ... model: "gpt-4-vision-preview" ... })
    
    return JSON.stringify({
      patientName: "Rahul Sharma",
      doctorName: "Dr. A. Gupta",
      medicines: [
        { name: "Dolo 650", dosage: "650mg", frequency: "BID", duration: "3 days" },
        { name: "Augmentin 625", dosage: "625mg", frequency: "BD", duration: "5 days" }
      ]
    }); // Mock for initial setup
  }

  private parseAIResponse(jsonString: string): OCRResult {
    try {
      const data = JSON.parse(jsonString);
      return {
        rawText: "Extracted from Rx...",
        confidence: 0.92, // Mock score
        extractedData: data
      };
    } catch {
      return {
        rawText: jsonString,
        confidence: 0.0,
        extractedData: { medicines: [] }
      };
    }
  }
}

export const ocrService = PharmaOCRService.getInstance();