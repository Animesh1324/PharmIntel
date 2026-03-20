import { createObjectPreview, normalizeImagePayload } from '../utils/imageUtils.js';
import { validateUploadFile } from '../utils/validationUtils.js';

export async function uploadPrescription({ file, sourceType = 'file', capturedDataUrl } = {}) {
  if (capturedDataUrl) {
    return {
      sourceType,
      fileName: `${sourceType}-capture-${Date.now()}.jpg`,
      fileType: 'image/jpeg',
      fileSize: 0,
      dataUrl: capturedDataUrl,
      previewUrl: capturedDataUrl,
      uploadedAt: new Date().toISOString(),
    };
  }

  const validation = validateUploadFile(file);
  if (!validation.isValid) {
    throw new Error(validation.errors.join(' '));
  }

  const normalizedAsset = await normalizeImagePayload(file);
  return {
    ...normalizedAsset,
    sourceType,
    previewUrl: createObjectPreview(file) || normalizedAsset.dataUrl,
    uploadedAt: new Date().toISOString(),
  };
}
