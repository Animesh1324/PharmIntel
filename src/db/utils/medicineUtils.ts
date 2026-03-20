/**
 * Database Utilities - Medicine Search & Management
 * Functions for searching, filtering, and managing medicine records
 */

import medicinesData from '../data/medicineMasterDB.json';
import interactionsData from '../data/interactionsDB.json';
import pricingData from '../data/pricingDB.json';
import type { MedicineMaster } from '../models';

// ============================================
// 1. MEDICINE SEARCH UTILITIES
// ============================================

/**
 * Search medicines by generic name (case-insensitive, partial match)
 */
export function searchByGenericName(query: string): MedicineMaster[] {
  const lowerQuery = query.toLowerCase();
  return medicinesData.medicines.filter((med) =>
    med.genericName.toLowerCase().includes(lowerQuery)
  ) as MedicineMaster[];
}

/**
 * Search medicines by brand name
 */
export function searchByBrandName(brandName: string): MedicineMaster[] {
  const lowerQuery = brandName.toLowerCase();
  return medicinesData.medicines.filter((med) =>
    med.brandNames.some((brand) =>
      brand.toLowerCase().includes(lowerQuery)
    )
  ) as MedicineMaster[];
}

/**
 * Get medicine by exact ID
 */
export function getMedicineByID(medicineID: string): MedicineMaster | undefined {
  return medicinesData.medicines.find((med) => med.id === medicineID) as MedicineMaster | undefined;
}

/**
 * Search medicines by drug class (antibiotic, painkiller, etc.)
 */
export function searchByDrugClass(drugClass: string): MedicineMaster[] {
  const lowerClass = drugClass.toLowerCase();
  return medicinesData.medicines.filter((med) =>
    med.drugClass.toLowerCase().includes(lowerClass)
  ) as MedicineMaster[];
}

/**
 * Search medicines by therapeutic use
 */
export function searchByTherapeuticUse(use: string): MedicineMaster[] {
  const lowerUse = use.toLowerCase();
  return medicinesData.medicines.filter((med) =>
    med.uses.some((u) => u.toLowerCase().includes(lowerUse))
  ) as MedicineMaster[];
}

/**
 * Get all OTC medicines
 */
export function getOTCMedicines(): MedicineMaster[] {
  return medicinesData.medicines.filter((med) => med.schedule === 'OTC') as MedicineMaster[];
}

/**
 * Get all prescription-only medicines
 */
export function getPrescriptionMedicines(): MedicineMaster[] {
  return medicinesData.medicines.filter((med) =>
    ['H', 'H1', 'X'].includes(med.schedule)
  ) as MedicineMaster[];
}

/**
 * Search medicines by strength and dosage form
 */
export function searchByStrengthAndForm(
  strength: string,
  dosageForm: string
): MedicineMaster[] {
  return medicinesData.medicines.filter((med) =>
    med.dosageForms.includes(dosageForm.toLowerCase()) &&
    med.strengthOptions.some(
      (s) => `${s.value}${s.unit}`.toLowerCase() === strength.toLowerCase()
    )
  ) as unknown as MedicineMaster[];
}

/**
 * Get medicines that follow specific pharmacopeia standards
 */
export function getMedicinesByPharmacopia(standard: 'IP' | 'USP' | 'BP' | 'EP'): MedicineMaster[] {
  return medicinesData.medicines.filter((med) => med.pharmacopeia[standard] === true) as unknown as MedicineMaster[];
}

// ============================================
// 2. PRICE COMPARISON UTILITIES
// ============================================

/**
 * Get price comparison for a medicine
 */
export function getPriceComparison(medicineName: string, strength?: string) {
  return pricingData.comparisons.find(
    (comp) =>
      comp.medicine.toLowerCase() === medicineName.toLowerCase() &&
      (!strength || comp.forms.some((f) => f.form.includes(strength)))
  );
}

/**
 * Find cheapest source for a medicine
 */
export function findCheapestSource(medicineID: string) {
  const medicine = getMedicineByID(medicineID);
  if (!medicine) return null;

  const prices = {
    oneMG: medicine.pricing.oneMG?.price || Infinity,
    apollo: medicine.pricing.apollo?.price || Infinity,
    government: medicine.pricing.nppaCeiling?.price || Infinity,
  };

  const cheapest = Object.entries(prices).reduce((prev, current) =>
    prev[1] < current[1] ? prev : current
  );

  return {
    source: cheapest[0] as 'oneMG' | 'apollo' | 'government',
    price: cheapest[1],
    discount: (
      ((medicine.pricing.nppaCeiling?.price || 0) - cheapest[1]) /
      (medicine.pricing.nppaCeiling?.price || 1)
    ) * 100,
  };
}

/**
 * Calculate savings across different sources
 */
export function calculateSavings(medicineID: string) {
  const medicine = getMedicineByID(medicineID);
  if (!medicine) return null;

  const govtPrice = medicine.pricing.nppaCeiling?.price || 0;
  const oneMGPrice = medicine.pricing.oneMG?.price || 0;
  const apolloPrice = medicine.pricing.apollo?.price || 0;

  return {
    oneMGSavings: {
      amount: govtPrice - oneMGPrice,
      percent: ((govtPrice - oneMGPrice) / govtPrice) * 100,
    },
    apolloSavings: {
      amount: govtPrice - apolloPrice,
      percent: ((govtPrice - apolloPrice) / govtPrice) * 100,
    },
    cheaperOption: oneMGPrice < apolloPrice ? 'oneMG' : 'apollo',
  };
}

// ============================================
// 3. INTERACTION CHECKING UTILITIES
// ============================================

/**
 * Check for drug-drug interactions
 */
export function checkDrugInteraction(drugA: string, drugB: string) {
  return interactionsData.interactions.find(
    (interaction) =>
      (interaction.drugA.toLowerCase() === drugA.toLowerCase() &&
        interaction.drugB.toLowerCase() === drugB.toLowerCase()) ||
      (interaction.drugA.toLowerCase() === drugB.toLowerCase() &&
        interaction.drugB.toLowerCase() === drugA.toLowerCase())
  );
}

/**
 * Check all interactions for a list of medicines
 */
export function checkMultipleDrugInteractions(medicines: string[]) {
  const interactions = [];

  for (let i = 0; i < medicines.length; i++) {
    for (let j = i + 1; j < medicines.length; j++) {
      const med1 = medicines[i];
      const med2 = medicines[j];
      if (med1 && med2) {
        const interaction = checkDrugInteraction(med1, med2);
        if (interaction) {
          interactions.push({
            ...interaction,
            drugA: med1,
            drugB: med2,
          });
        }
      }
    }
  }

  return interactions;
}

/**
 * Check drug-alcohol interactions
 */
export function checkAlcoholInteraction(drugName: string) {
  return interactionsData.alcoholInteractions.find(
    (interaction) =>
      interaction.drugName.toLowerCase() === drugName.toLowerCase()
  );
}

/**
 * Check drug-food interactions
 */
export function checkFoodInteraction(drugName: string, foodItem: string) {
  return interactionsData.foodInteractions.find(
    (interaction) =>
      interaction.drugName.toLowerCase() === drugName.toLowerCase() &&
      interaction.foodItem.toLowerCase() === foodItem.toLowerCase()
  );
}

// ============================================
// 4. MEDICINE INFORMATION UTILITIES
// ============================================

/**
 * Get all side effects for a medicine
 */
export function getSideEffects(medicineID: string): string[] {
  const medicine = getMedicineByID(medicineID);
  return medicine?.sideEffects || [];
}

/**
 * Get contraindications for a medicine
 */
export function getContraindications(medicineID: string): string[] {
  const medicine = getMedicineByID(medicineID);
  return medicine?.contraindications || [];
}

/**
 * Get all uses for a medicine
 */
export function getMedicineUses(medicineID: string): string[] {
  const medicine = getMedicineByID(medicineID);
  return medicine?.uses || [];
}

/**
 * Check if medicine is available in a specific strength
 */
export function checkStrengthAvailability(medicineID: string, strength: number, unit: string): boolean {
  const medicine = getMedicineByID(medicineID);
  return medicine?.strengthOptions.some(
    (s) => s.value === strength && s.unit === unit
  ) || false;
}

/**
 * Check if medicine is available in a specific form
 */
export function checkFormAvailability(medicineID: string, form: string): boolean {
  const medicine = getMedicineByID(medicineID);
  return medicine?.dosageForms.includes(form.toLowerCase()) || false;
}

// ============================================
// 5. POPULATION/AGGREGATION UTILITIES
// ============================================

/**
 * Get all generic medicines in database
 */
export function getAllGenerics(): string[] {
  return [...new Set(medicinesData.medicines.map((m) => m.genericName))];
}

/**
 * Get all brands in database
 */
export function getAllBrands(): string[] {
  return [
    ...new Set(
      medicinesData.medicines.flatMap((m) => m.brandNames)
    ),
  ];
}

/**
 * Get all drug classes
 */
export function getAllDrugClasses(): string[] {
  return [...new Set(medicinesData.medicines.map((m) => m.drugClass))];
}

/**
 * Get count of medicines by schedule
 */
export function getMedicineCountBySchedule() {
  return {
    OTC: medicinesData.medicines.filter((m) => m.schedule === 'OTC').length,
    H: medicinesData.medicines.filter((m) => m.schedule === 'H').length,
    H1: medicinesData.medicines.filter((m) => m.schedule === 'H1').length,
    X: medicinesData.medicines.filter((m) => m.schedule === 'X').length,
  };
}

// ============================================
// 6. BATCH IMPORT/EXPORT UTILITIES
// ============================================

/**
 * Export medicines for backup
 */
export function exportMedicines(format: 'json' | 'csv' = 'json'): string {
  if (format === 'json') {
    return JSON.stringify(medicinesData.medicines, null, 2);
  }

  // CSV export
  const headers = [
    'ID',
    'Generic Name',
    'Brand Names',
    'Manufacturer',
    'Schedule',
    'Price',
  ];
  let csv = headers.join(',') + '\n';

  medicinesData.medicines.forEach((med) => {
    csv += `"${med.id}","${med.genericName}","${med.brandNames.join('; ')}","${med.manufacturer}","${med.schedule}","${med.pricing.avgRetailPrice}"\n`;
  });

  return csv;
}

export default {
  searchByGenericName,
  searchByBrandName,
  getMedicineByID,
  searchByDrugClass,
  searchByTherapeuticUse,
  getOTCMedicines,
  getPrescriptionMedicines,
  searchByStrengthAndForm,
  getMedicinesByPharmacopia,
  getPriceComparison,
  findCheapestSource,
  calculateSavings,
  checkDrugInteraction,
  checkMultipleDrugInteractions,
  checkAlcoholInteraction,
  checkFoodInteraction,
  getSideEffects,
  getContraindications,
  getMedicineUses,
  checkStrengthAvailability,
  checkFormAvailability,
  getAllGenerics,
  getAllBrands,
  getAllDrugClasses,
  getMedicineCountBySchedule,
  exportMedicines,
};
