import drugMasterDatabase from './DrugMasterDatabase.json';
import { normalizeText } from '../../utils/formatUtils.js';

function buildSearchTokens(drug) {
  return [
    drug.genericName,
    ...(drug.brandNames || []),
    ...(drug.aliases || []),
    ...(drug.visionKeywords || []),
  ]
    .map((token) => normalizeText(token))
    .filter(Boolean);
}

export function getDrugCatalog() {
  return drugMasterDatabase;
}

export function getDrugById(drugId) {
  return drugMasterDatabase.find((drug) => drug.id === drugId) || null;
}

export function searchDrugs(query) {
  const normalizedQuery = normalizeText(query);
  if (!normalizedQuery) {
    return [];
  }

  return drugMasterDatabase
    .map((drug) => {
      const tokens = buildSearchTokens(drug);
      const score = tokens.reduce((sum, token) => {
        if (token === normalizedQuery) {
          return sum + 1;
        }
        if (token.includes(normalizedQuery) || normalizedQuery.includes(token)) {
          return sum + 0.65;
        }
        return sum;
      }, 0);

      return { drug, score };
    })
    .filter((entry) => entry.score > 0)
    .sort((left, right) => right.score - left.score)
    .map((entry) => entry.drug);
}

export function findDrugByName(name) {
  return searchDrugs(name)[0] || null;
}

export function findDrugByBarcode(barcode) {
  const normalized = String(barcode || '').replace(/[^0-9A-Z-]/gi, '').trim();
  if (!normalized) {
    return null;
  }

  return (
    drugMasterDatabase.find((drug) =>
      (drug.barcodePatterns || []).some((pattern) => {
        const normalizedPattern = String(pattern || '').replace(/[^0-9A-Z-]/gi, '').trim();
        if (!normalizedPattern) {
          return false;
        }

        return (
          normalized === normalizedPattern ||
          normalized.startsWith(normalizedPattern) ||
          normalizedPattern.startsWith(normalized)
        );
      })
    ) || null
  );
}

export function findDrugByVisionLabel(label) {
  const normalizedLabel = normalizeText(label);
  if (!normalizedLabel) {
    return null;
  }

  return (
    drugMasterDatabase.find((drug) =>
      buildSearchTokens(drug).some((token) => token.includes(normalizedLabel) || normalizedLabel.includes(token))
    ) || null
  );
}

export function getDrugAlternatives(drugId) {
  const activeDrug = getDrugById(drugId);
  if (!activeDrug) {
    return [];
  }

  return drugMasterDatabase.filter(
    (drug) => drug.id !== drugId && drug.therapyClass === activeDrug.therapyClass
  );
}
