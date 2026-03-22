import { normalizeText, titleCase } from './formatUtils.js';

export function sanitizeBarcode(barcode = '') {
  const raw = String(barcode || '').trim();
  if (!raw) {
    return '';
  }

  // Attempt to pull common query params from QR links first.
  try {
    if (/^https?:\/\//i.test(raw)) {
      const parsed = new URL(raw);
      const candidates = [
        parsed.searchParams.get('barcode'),
        parsed.searchParams.get('code'),
        parsed.searchParams.get('gtin'),
        parsed.searchParams.get('upc'),
        parsed.searchParams.get('ean'),
      ].filter(Boolean);

      if (candidates.length > 0) {
        return String(candidates[0]).replace(/[^\dA-Z-]/gi, '').trim();
      }
    }
  } catch {
    // Ignore malformed URL strings and continue with fallback extraction.
  }

  const cleaned = raw.replace(/[^\dA-Z-]/gi, '').trim();
  const digitBlock = raw.match(/\d{8,14}/);
  if (digitBlock && digitBlock[0]) {
    return digitBlock[0];
  }

  return cleaned;
}

export function detectBarcodeType(barcode = '') {
  const clean = sanitizeBarcode(barcode);
  if (/^\d{13}$/.test(clean)) {
    return 'EAN-13';
  }
  if (/^\d{12}$/.test(clean)) {
    return 'UPC-A';
  }
  if (/^\d{8}$/.test(clean)) {
    return 'EAN-8';
  }
  return 'Unknown';
}

export function normalizeVisionKeywords(labels = []) {
  return labels
    .map((label) => normalizeText(label))
    .filter(Boolean);
}

export function deriveProductHints({ barcode, textHint, imageLabels = [] } = {}) {
  const hints = new Set();

  if (barcode) {
    hints.add(sanitizeBarcode(barcode));
  }

  if (textHint) {
    normalizeText(textHint)
      .split(/\s+/)
      .filter(Boolean)
      .forEach((token) => hints.add(token));
  }

  normalizeVisionKeywords(imageLabels).forEach((token) => hints.add(token));
  return Array.from(hints);
}

export function describeScanResult(result) {
  if (!result) {
    return 'No product match found.';
  }

  const label = result.genericName || result.name || 'medicine';
  return `${titleCase(label)} identified from ${result.scanMode || 'scan'} with ${Math.round((result.confidence || 0) * 100)}% confidence.`;
}
