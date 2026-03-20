/**
 * Product Scanner Database Model
 * Barcode, QR code, and vision-based packaging recognition
 */

export interface ProductScanRecord {
  id: string;
  scanCode: string; // Barcode, QR, or extracted code
  codeType: 'barcode' | 'qrcode' | 'packaging' | 'ndc' | 'hsn';
  linkedMedicineID: string; // Reference to MedicineMaster
  linkedMedicineName: string;
  manufacturer: string;
  batchNumber?: string;
  expiryDate?: string;
  packagingRecognitionHints: {
    color?: string;
    shape?: string;
    imageHash?: string; // For vision recognition
    packageSize?: string;
    distinguishingFeatures?: string[];
  };
  alternates: Array<{
    medicineID: string;
    medicineName: string;
    similarity: number; // 0-100
  }>;
  verifiedByUser: boolean;
  confidenceScore: number; // 0-100, scanning accuracy
  created: string;
  lastUpdated: string;
}

export interface PackagingMarker {
  medicineID: string;
  medicineName: string;
  packagingFeatures: {
    primaryColor: string;
    secondaryColor?: string;
    shape: string;
    size: string;
    logoMarks: string[];
  };
  barcodeFormats: string[];
  commonScams: string[]; // Known counterfeit signs
}
