import { comparePrescriptionPricing, getMedicinePricing } from '../features/drugEngine/DrugPricingEngine.js';

export async function fetchPricing({ medicines = [], drugId, quantityMultiplier = 1 } = {}) {
  if (drugId) {
    return getMedicinePricing(drugId, quantityMultiplier);
  }

  return comparePrescriptionPricing(medicines, quantityMultiplier);
}
