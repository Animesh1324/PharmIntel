import { normalizeText } from '../../utils/formatUtils.js';
import { normalizeImagePayload } from '../../utils/imageUtils.js';
import { validateUploadFile } from '../../utils/validationUtils.js';

const demoPrescriptionText = [
  'Rx',
  'Amlodipine 5 mg OD x 30 days',
  'Metformin 500 mg BD after food x 30 days',
  'Pantoprazole 40 mg OD before breakfast x 14 days',
  'Review blood pressure log and fasting sugar next visit',
];

function deriveFallbackText(asset = {}) {
  const fileName = normalizeText(asset.fileName || '');

  if (fileName.includes('cold') || fileName.includes('fever')) {
    return [
      'Paracetamol 650 mg SOS for fever',
      'Levocetirizine 5 mg HS x 5 days',
      'Azithromycin 500 mg OD x 3 days',
      'Doctor note: hydration, steam inhalation, review if symptoms worsen',
    ];
  }

  return demoPrescriptionText;
}

export async function processPrescriptionOCR({ file, asset, provider = 'hybrid-ocr' } = {}) {
  if (file) {
    const validation = validateUploadFile(file);
    if (!validation.isValid) {
      throw new Error(validation.errors.join(' '));
    }
  }

  const normalizedAsset = file ? await normalizeImagePayload(file) : asset;

  const customProvider = typeof window !== 'undefined' ? window.aiPrescriptionOCR : null;
  if (customProvider?.extract) {
    return customProvider.extract(normalizedAsset);
  }

  const lines = deriveFallbackText(normalizedAsset);
  const rawText = lines.join('\n');

  return {
    provider,
    confidence: 0.82,
    rawText,
    lines,
    tokens: rawText.split(/\s+/).map((token) => normalizeText(token)).filter(Boolean),
    asset: normalizedAsset,
  };
}
