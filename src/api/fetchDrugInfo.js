import {
  findDrugByBarcode,
  findDrugByName,
  findDrugByVisionLabel,
  getDrugAlternatives,
} from '../features/drugEngine/DrugInfoEngine.js';

export async function fetchDrugInfo({ query, barcode, visionLabel } = {}) {
  const matchedDrug =
    findDrugByBarcode(barcode) || findDrugByName(query) || findDrugByVisionLabel(visionLabel);

  if (!matchedDrug) {
    return null;
  }

  return {
    ...matchedDrug,
    alternatives: getDrugAlternatives(matchedDrug.id),
  };
}
