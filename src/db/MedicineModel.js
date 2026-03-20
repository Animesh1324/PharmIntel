export function createMedicineModel(drug = {}, overrides = {}) {
  return {
    id: overrides.id || drug.id || `medicine-${Date.now()}`,
    drugId: overrides.drugId || drug.id,
    genericName: overrides.genericName || drug.genericName || 'Unknown medicine',
    displayName: overrides.displayName || drug.brandNames?.[0] || drug.genericName || 'Unknown medicine',
    strength: overrides.strength || drug.strengths?.[0] || '',
    dosage: overrides.dosage || '',
    frequency: overrides.frequency || '',
    duration: overrides.duration || '',
    instructions: overrides.instructions || '',
    usage: overrides.usage || drug.uses || [],
    className: overrides.className || drug.therapyClass || '',
    manufacturer: overrides.manufacturer || drug.manufacturer || '',
    pricing: overrides.pricing || drug.pricing || {},
    interactionRisk: overrides.interactionRisk || 'low',
    registration: overrides.registration || drug.registrations || {},
    notes: overrides.notes || [],
    mappingConfidence: overrides.mappingConfidence || 0,
  };
}

export function serializeMedicineModel(medicine) {
  return {
    ...medicine,
    usage: [...(medicine.usage || [])],
    notes: [...(medicine.notes || [])],
  };
}
