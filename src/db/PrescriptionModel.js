const PRESCRIPTION_STORAGE_KEY = 'pharmaintel.prescriptions.v2026';
const inMemoryPrescriptionStore = [];

function canUseStorage() {
  return typeof window !== 'undefined' && typeof window.localStorage !== 'undefined';
}

function readRecords() {
  if (!canUseStorage()) {
    return [...inMemoryPrescriptionStore];
  }

  const raw = window.localStorage.getItem(PRESCRIPTION_STORAGE_KEY);
  return raw ? JSON.parse(raw) : [];
}

function writeRecords(records) {
  if (!canUseStorage()) {
    inMemoryPrescriptionStore.splice(0, inMemoryPrescriptionStore.length, ...records);
    return;
  }

  window.localStorage.setItem(PRESCRIPTION_STORAGE_KEY, JSON.stringify(records));
}

export function createPrescriptionModel({
  userId,
  sourceType,
  asset,
  parsedPrescription,
  mappedMedicines,
  analysis,
}) {
  return {
    id: `rx-${Date.now()}`,
    userId,
    sourceType: sourceType || 'upload',
    uploadedAt: new Date().toISOString(),
    asset: {
      fileName: asset?.fileName || 'captured-image.jpg',
      fileType: asset?.fileType || 'image/jpeg',
      dataUrl: asset?.dataUrl || null,
      previewUrl: asset?.previewUrl || asset?.dataUrl || null,
    },
    parsedPrescription,
    mappedMedicines,
    analysis,
  };
}

export function savePrescription(record) {
  const records = readRecords();
  records.unshift(record);
  writeRecords(records);
  return record;
}

export function getPrescriptionHistoryByUser(userId) {
  return readRecords().filter((record) => record.userId === userId);
}

export function getLatestPrescription(userId) {
  return getPrescriptionHistoryByUser(userId)[0] || null;
}
