// src/shared/getMedicineFullInfo.ts
// Unified service for fetching full medicine intelligence by drug_id, brand_name, or gtin
import { DatabaseService } from '../db/service';
import type { MedicineMaster } from '../db/models';

const db = new DatabaseService();

export interface MedicineFullInfoParams {
  drug_id?: string;
  brand_name?: string;
  gtin?: string;
}

/**
 * Unified medicine intelligence fetcher
 * @returns {Promise<object|null>} Normalized medicine info or null if not found
 */
export async function getMedicineFullInfo({
  drug_id,
  brand_name,
  gtin,
}: MedicineFullInfoParams) {
  await db.initialize();
  let med: MedicineMaster | undefined | null = null;

  // 1. Resolve drug_id if needed
  if (drug_id) {
    med = db.medicine.getByID(drug_id);
  } else if (brand_name) {
    const matches = db.medicine.searchByBrandName(brand_name);
    med = matches && matches[0];
  } else if (gtin) {
    // TODO: Implement GTIN → brand_name mapping if available
    // For now, treat GTIN as a brand_name or id
    const matches = db.medicine.searchByBrandName(gtin) || db.medicine.getByID(gtin);
    med = Array.isArray(matches) ? matches[0] : matches;
  }
  if (!med) return null;

  // 2. Gather all related info
  const genericName = med.genericName;
  const brandNames = med.brandNames || [];
  const strength =
    (med.strengthOptions || [])
      .map((s) => `${s.value}${s.unit}`)
      .join(', ');
  const dosageForm = (med.dosageForms || []).join(', ');
  const indications = med.uses || [];
  const sideEffects = med.sideEffects || db.medicine.getSideEffects(med.id) || [];
  const interactions = db.medicine.checkMultipleDrugInteractions([genericName, ...brandNames]) || [];
  const foodWarnings = db.medicine.checkFoodInteraction(genericName, 'food') || [];
  const pricing = db.medicine.getPriceComparison(genericName) || [];
  const manufacturer = med.manufacturer || '';
  const barcodes = med.scanningCodes?.barcode ? [med.scanningCodes.barcode] : [];
  const packagingInfo = med.scanningCodes?.packagingMarks?.join(', ') || '';

  return {
    genericName,
    brandNames,
    strength,
    dosageForm,
    indications,
    sideEffects,
    interactions,
    foodWarnings,
    pricing,
    manufacturer,
    barcodes,
    packagingInfo,
  };
}
