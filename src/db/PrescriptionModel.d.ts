export interface PrescriptionRecord {
  id: string;
  userId: string;
  sourceType: string;
  uploadedAt: string;
  asset: {
    fileName: string;
    fileType: string;
    dataUrl: string | null;
    previewUrl: string | null;
  };
  parsedPrescription?: Record<string, unknown>;
  mappedMedicines: Array<{ displayName: string }>;
  analysis?: Record<string, unknown>;
}

export interface CreatePrescriptionModelParams {
  userId: string;
  sourceType?: string;
  asset?: {
    fileName?: string;
    fileType?: string;
    dataUrl?: string;
    previewUrl?: string;
  };
  parsedPrescription?: Record<string, unknown>;
  mappedMedicines?: Array<{ displayName: string }>;
  analysis?: Record<string, unknown>;
}

export function createPrescriptionModel(params: CreatePrescriptionModelParams): PrescriptionRecord;
export function savePrescription(record: PrescriptionRecord): PrescriptionRecord;
export function getPrescriptionHistoryByUser(userId: string): PrescriptionRecord[];
export function getLatestPrescription(userId: string): PrescriptionRecord | null;
