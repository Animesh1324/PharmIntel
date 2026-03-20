const SUPPORTED_IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/heic'];
const SUPPORTED_DOCUMENT_TYPES = ['application/pdf'];

export function validateUploadFile(file) {
  if (!file) {
    return { isValid: false, errors: ['No file selected.'] };
  }

  const errors = [];
  const allowedTypes = [...SUPPORTED_IMAGE_TYPES, ...SUPPORTED_DOCUMENT_TYPES];

  if (!allowedTypes.includes(file.type)) {
    errors.push('Unsupported file type. Upload JPG, PNG, WEBP, HEIC, or PDF.');
  }

  if (file.size > 12 * 1024 * 1024) {
    errors.push('File size exceeds the 12MB upload limit.');
  }

  return { isValid: errors.length === 0, errors };
}

export function validatePatientProfile(profile = {}) {
  const errors = [];

  if (!profile.id) {
    errors.push('Patient identifier is required.');
  }

  if (profile.age && (profile.age < 0 || profile.age > 120)) {
    errors.push('Patient age appears invalid.');
  }

  return { isValid: errors.length === 0, errors };
}

export function validatePrescriptionPayload(payload = {}) {
  const errors = [];

  if (!payload.userId) {
    errors.push('User context is required.');
  }

  if (!payload.asset?.dataUrl && !payload.asset?.fileName) {
    errors.push('Prescription asset is missing.');
  }

  return { isValid: errors.length === 0, errors };
}

export function validateScanPayload(payload = {}) {
  const errors = [];

  if (!payload.barcode && !payload.imageDataUrl && !payload.textHint) {
    errors.push('Provide a barcode, product image, or identifying text hint.');
  }

  return { isValid: errors.length === 0, errors };
}

export function isImageLikeFile(file) {
  return Boolean(file?.type && SUPPORTED_IMAGE_TYPES.includes(file.type));
}

export function isPdfFile(file) {
  return Boolean(file?.type && SUPPORTED_DOCUMENT_TYPES.includes(file.type));
}
