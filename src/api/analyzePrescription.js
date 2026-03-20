import { processPrescriptionOCR } from '../features/ai/OCRProcessor.js';
import { parsePrescriptionText } from '../features/ai/PrescriptionParser.js';
import { mapPrescriptionMedicines } from '../features/ai/MedicineMapper.js';
import { predictPrescriptionRisk } from '../features/ai/AIHealthRiskPredictor.js';
import { analyzeDrugSafety } from '../features/drugEngine/DrugSafetyEngine.js';
import { comparePrescriptionPricing } from '../features/drugEngine/DrugPricingEngine.js';
import { getPrescriptionHistoryByUser, createPrescriptionModel } from '../db/PrescriptionModel.js';
import { getUserById, seedDemoPatientProfile } from '../db/UserModel.js';
import { validatePrescriptionPayload } from '../utils/validationUtils.js';

export async function analyzePrescription({ userId, asset, file } = {}) {
  const validation = validatePrescriptionPayload({
    userId,
    asset: asset || { fileName: file?.name },
  });

  if (!validation.isValid) {
    throw new Error(validation.errors.join(' '));
  }

  const patientProfile = getUserById(userId) || seedDemoPatientProfile(userId);
  const history = getPrescriptionHistoryByUser(userId);

  const ocrResult = await processPrescriptionOCR({ file, asset });
  const parsedPrescription = parsePrescriptionText(ocrResult);
  const mappingResult = mapPrescriptionMedicines(parsedPrescription.medicines);
  const safetyReport = analyzeDrugSafety({
    mappedMedicines: mappingResult.mappedMedicines,
    patientProfile,
    history,
  });
  const pricing = comparePrescriptionPricing(mappingResult.mappedMedicines);
  const riskPrediction = predictPrescriptionRisk({
    mappedMedicines: mappingResult.mappedMedicines,
    safetyReport,
    patientHistory: history,
    patientProfile,
  });

  const dietPrecautionSummary = safetyReport.foodPrecautions?.aggregated?.summary ||
    'Follow meal timing, hydration, and clinician advice for each medicine.';

  const analysis = {
    ocr: ocrResult,
    parsedPrescription,
    mapping: mappingResult,
    safety: safetyReport,
    foodPrecautions: safetyReport.foodPrecautions,
    dietPrecautionSummary,
    pricing,
    riskPrediction,
    recommendedActions: [
      'Confirm mapped medicines with the original prescription image.',
      'Escalate severe interaction or allergy alerts before fulfillment.',
      'Discuss lower-cost but clinically acceptable options if affordability is a concern.',
      `Diet and lifestyle precautions: ${dietPrecautionSummary}`,
    ],
  };

  return {
    patientProfile,
    history,
    analysis,
    draftRecord: createPrescriptionModel({
      userId,
      sourceType: asset?.sourceType || 'file',
      asset: asset || ocrResult.asset,
      parsedPrescription,
      mappedMedicines: mappingResult.mappedMedicines,
      analysis,
    }),
  };
}
