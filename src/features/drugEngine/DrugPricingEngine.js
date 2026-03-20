import { getDrugById } from './DrugInfoEngine.js';

function buildSourcePricing(drug, quantityMultiplier = 1) {
  const pricing = drug.pricing || {};
  const nppaCeiling = Number(pricing.nppaCeiling || 0) * quantityMultiplier;
  const oneMg = Number(pricing.oneMg || 0) * quantityMultiplier;
  const apollo = Number(pricing.apollo || 0) * quantityMultiplier;

  return {
    nppa: { label: 'NPPA ceiling', value: nppaCeiling },
    oneMg: { label: '1MG estimate', value: oneMg },
    apollo: { label: 'Apollo estimate', value: apollo },
  };
}

export function getMedicinePricing(drugId, quantityMultiplier = 1) {
  const drug = getDrugById(drugId);
  if (!drug) {
    return null;
  }

  const sources = buildSourcePricing(drug, quantityMultiplier);
  const values = Object.values(sources).map((item) => item.value).filter(Boolean);

  return {
    drugId,
    genericName: drug.genericName,
    packSize: drug.pricing?.packSize || 'Standard pack',
    currency: drug.pricing?.currency || 'INR',
    sources,
    lowest: Math.min(...values),
    highest: Math.max(...values),
  };
}

export function comparePrescriptionPricing(medicines = [], quantityMultiplier = 1) {
  const lineItems = medicines
    .map((medicine) => getMedicinePricing(medicine.drugId || medicine.id, quantityMultiplier))
    .filter(Boolean);

  const totals = lineItems.reduce(
    (accumulator, item) => {
      accumulator.nppa += item.sources.nppa.value;
      accumulator.oneMg += item.sources.oneMg.value;
      accumulator.apollo += item.sources.apollo.value;
      return accumulator;
    },
    { nppa: 0, oneMg: 0, apollo: 0 }
  );

  return {
    lineItems,
    totals,
    lowestChannel: Object.entries(totals).sort((left, right) => left[1] - right[1])[0]?.[0] || 'nppa',
  };
}
