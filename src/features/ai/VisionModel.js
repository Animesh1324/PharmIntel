import { deriveProductHints, sanitizeBarcode } from '../../utils/scannerUtils.js';
import { findDrugByBarcode, findDrugByName, findDrugByVisionLabel } from '../drugEngine/DrugInfoEngine.js';

export async function analyzeProductBarcode({ barcode, textHint } = {}) {
  const normalizedBarcode = sanitizeBarcode(barcode);
  const matchedDrug = findDrugByBarcode(normalizedBarcode) || findDrugByName(textHint || normalizedBarcode);

  return {
    scanMode: 'barcode',
    barcode: normalizedBarcode,
    confidence: matchedDrug ? 0.94 : 0.3,
    match: matchedDrug,
  };
}

export async function analyzeProductVision({ imageDataUrl, textHint, labels = [] } = {}) {
  const hints = deriveProductHints({ textHint, imageLabels: labels });
  let matchedDrug = null;

  for (const hint of hints) {
    matchedDrug = findDrugByVisionLabel(hint);
    if (matchedDrug) {
      break;
    }
  }

  if (!matchedDrug && imageDataUrl) {
    matchedDrug = findDrugByVisionLabel(imageDataUrl.slice(0, 80));
  }

  return {
    scanMode: 'vision',
    labels: hints,
    confidence: matchedDrug ? 0.8 : 0.28,
    match: matchedDrug,
  };
}
