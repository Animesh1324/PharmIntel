import { deriveProductHints, sanitizeBarcode } from '../../utils/scannerUtils.js';
import { findDrugByBarcode, findDrugByName, findDrugByVisionLabel } from '../drugEngine/DrugInfoEngine.js';
import productScanDB from '../../db/data/productScanDB.json';

function extractBatchAndExpiry(text = '') {
  const content = String(text || '');
  const batchMatch = content.match(/\b(?:batch|lot|bn)\s*[:#-]?\s*([A-Z0-9-]{4,20})\b/i);
  const expiryMatch = content.match(/\b(?:exp|expiry|expires)\s*[:#-]?\s*(\d{2}[\/\-]\d{2,4}|\d{4}[\/\-]\d{2}[\/\-]\d{2})\b/i);

  return {
    batchNumber: batchMatch ? batchMatch[1] : null,
    expiryDate: expiryMatch ? expiryMatch[1] : null,
  };
}

function getScanRecordByCode(scanCode) {
  if (!scanCode) {
    return null;
  }

  return productScanDB.scanRecords.find((item) => String(item.scanCode) === String(scanCode)) || null;
}

function evaluateAuthenticity({ scanRecord, batchNumber, expiryDate, labels = [] } = {}) {
  let score = scanRecord?.confidenceScore ? scanRecord.confidenceScore / 100 : 0.52;
  const reasons = [];

  if (scanRecord?.verifiedByUser) {
    score += 0.12;
    reasons.push('Matched verified scan record.');
  }

  if (batchNumber && scanRecord?.batchNumber && batchNumber.toUpperCase() === scanRecord.batchNumber.toUpperCase()) {
    score += 0.08;
    reasons.push('Batch number matches reference data.');
  }

  if (expiryDate && scanRecord?.expiryDate && String(expiryDate).includes(String(scanRecord.expiryDate).slice(0, 7))) {
    score += 0.05;
    reasons.push('Expiry pattern aligns with known package.');
  }

  const matchingFeatures = (scanRecord?.packagingRecognitionHints?.distinguishingFeatures || []).filter((feature) =>
    labels.some((label) => String(label).toLowerCase().includes(String(feature).toLowerCase().split(' ')[0]))
  );

  if (matchingFeatures.length > 0) {
    score += Math.min(0.1, matchingFeatures.length * 0.03);
    reasons.push(`Packaging cues matched: ${matchingFeatures.join(', ')}`);
  }

  const authenticityScore = Math.max(0.08, Math.min(0.99, score));
  const authenticityLabel = authenticityScore >= 0.78 ? 'likely-genuine' : authenticityScore >= 0.55 ? 'review-needed' : 'high-risk-counterfeit';

  return {
    authenticityScore,
    authenticityLabel,
    reasons,
  };
}

export async function analyzeProductBarcode({ barcode, textHint } = {}) {
  const normalizedBarcode = sanitizeBarcode(barcode);
  const matchedDrug = findDrugByBarcode(normalizedBarcode) || findDrugByName(textHint || normalizedBarcode);
  const scanRecord = getScanRecordByCode(normalizedBarcode);
  const batchAndExpiry = extractBatchAndExpiry(textHint || '');
  const authenticity = evaluateAuthenticity({
    scanRecord,
    batchNumber: batchAndExpiry.batchNumber,
    expiryDate: batchAndExpiry.expiryDate,
  });

  return {
    scanMode: 'barcode',
    barcode: normalizedBarcode,
    confidence: matchedDrug ? 0.94 : 0.3,
    scanRecord,
    ...batchAndExpiry,
    ...authenticity,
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

  const scanRecord = hints.map((hint) => getScanRecordByCode(hint)).find(Boolean) || null;
  const { batchNumber, expiryDate } = extractBatchAndExpiry([textHint, ...labels].join(' '));
  const authenticity = evaluateAuthenticity({
    scanRecord,
    batchNumber,
    expiryDate,
    labels: hints,
  });

  return {
    scanMode: 'vision',
    labels: hints,
    confidence: matchedDrug ? 0.8 : 0.28,
    scanRecord,
    batchNumber,
    expiryDate,
    ...authenticity,
    match: matchedDrug,
  };
}
