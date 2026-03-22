import { createMedicineModel } from '../../db/MedicineModel.js';
import { normalizeText } from '../../utils/formatUtils.js';
import { searchDrugs } from '../drugEngine/DrugInfoEngine.js';

function scoreMatch(prescriptionMedicine, drug) {
  const baseName = normalizeText(prescriptionMedicine?.name || '');
  if (!baseName) {
    return 0;
  }

  const candidates = [drug.genericName, ...(drug.brandNames || []), ...(drug.aliases || [])]
    .map((item) => normalizeText(item))
    .filter(Boolean);

  if (candidates.length === 0) {
    return 0;
  }

  if (candidates.includes(baseName)) {
    return 0.98;
  }

  if (candidates.some((candidate) => candidate.includes(baseName) || baseName.includes(candidate))) {
    return 0.84;
  }

  return 0.54;
}

export function mapPrescriptionMedicines(parsedMedicines = []) {
  const mappedMedicines = [];
  const unmatchedMedicines = [];

  (Array.isArray(parsedMedicines) ? parsedMedicines : []).forEach((medicine) => {
    const medicineName = String(medicine?.name || '').trim();
    if (!medicineName) {
      unmatchedMedicines.push(medicine);
      return;
    }

    const candidates = searchDrugs(medicineName);
    const topMatch = candidates[0];

    if (!topMatch) {
      unmatchedMedicines.push(medicine);
      return;
    }

    const confidence = Math.max(0.01, scoreMatch(medicine, topMatch));
    mappedMedicines.push(
      createMedicineModel(topMatch, {
        drugId: topMatch.id,
        displayName: topMatch.brandNames?.[0] || topMatch.genericName,
        genericName: topMatch.genericName,
        strength: medicine.strength || topMatch.strengths?.[0] || '',
        dosage: medicine.dosage,
        frequency: medicine.frequency,
        duration: medicine.duration,
        instructions: medicine.instructions,
        manufacturer: topMatch.manufacturer,
        pricing: topMatch.pricing,
        registration: topMatch.registrations,
        notes: [`Mapped with ${Math.round(confidence * 100)}% confidence`],
        mappingConfidence: confidence,
      })
    );
  });

  return { mappedMedicines, unmatchedMedicines };
}
