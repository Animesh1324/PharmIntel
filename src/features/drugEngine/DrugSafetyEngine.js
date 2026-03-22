import { summarizeRiskLevel } from '../../utils/formatUtils.js';
import { getDrugById } from './DrugInfoEngine.js';
import { checkDrugInteractions } from './DrugInteractionChecker.js';
import { buildPrescriptionFoodPrecautions } from './FoodPrecautionEngine.js';

function parseStrengthInMg(strength = '') {
  const match = String(strength).match(/(\d+(?:\.\d+)?)\s*(mg|mcg|g)/i);
  if (!match) {
    return null;
  }

  const value = Number(match[1]);
  const unit = String(match[2]).toLowerCase();
  if (Number.isNaN(value)) {
    return null;
  }

  if (unit === 'g') {
    return value * 1000;
  }
  if (unit === 'mcg') {
    return value / 1000;
  }
  return value;
}

function frequencyFactor(frequency = '') {
  const normalized = String(frequency).toLowerCase();
  if (normalized.includes('three')) return 3;
  if (normalized.includes('twice')) return 2;
  if (normalized.includes('once')) return 1;
  if (normalized.includes('bedtime')) return 1;
  if (normalized.includes('sos') || normalized.includes('as needed')) return 1;
  return 1;
}

export function analyzeDrugSafety({ mappedMedicines = [], patientProfile = {}, history = [] } = {}) {
  const alerts = [];
  const activeTherapyClasses = new Map();
  const safeMedicines = Array.isArray(mappedMedicines) ? mappedMedicines : [];
  const safeHistory = Array.isArray(history) ? history : [];
  const normalizedProfile = patientProfile && typeof patientProfile === 'object' ? patientProfile : {};
  const foodPrecautions = buildPrescriptionFoodPrecautions(safeMedicines);
  let overdoseRiskFlags = 0;

  safeMedicines.forEach((medicine) => {
    const drug = getDrugById(medicine.drugId || medicine.id);
    if (!drug) {
      return;
    }

    const therapyClass = drug.therapyClass || 'Unknown';
    activeTherapyClasses.set(therapyClass, [...(activeTherapyClasses.get(therapyClass) || []), drug.genericName]);

    const allergyConflict = (normalizedProfile.allergies || []).some((allergy) =>
      drug.contraindications?.some((item) => item.toLowerCase().includes(String(allergy).toLowerCase()))
    );

    if (allergyConflict) {
      alerts.push({
        type: 'allergy',
        severity: 'high',
        title: `${drug.genericName} conflicts with documented allergy history`,
        recommendation: 'Review the prescription manually before dispensing.',
      });
    }

    if ((Number(normalizedProfile.age) || 0) >= 65 && drug.sideEffects?.serious?.length) {
      alerts.push({
        type: 'geriatric',
        severity: 'moderate',
        title: `${drug.genericName} needs closer monitoring in older adults`,
        recommendation: 'Review dosing, renal function, and fall-risk before continuation.',
      });
    }

    if (Boolean(normalizedProfile.isPregnant) && drug.contraindications?.some((item) => String(item).toLowerCase().includes('pregnan'))) {
      alerts.push({
        type: 'pregnancy',
        severity: 'high',
        title: `${drug.genericName} has pregnancy-related caution`,
        recommendation: 'Escalate to clinician review before continuation.',
      });
    }

    const doseMg = parseStrengthInMg(medicine.strength);
    const dailyDoseMg = doseMg ? doseMg * frequencyFactor(medicine.frequency) : 0;
    if (dailyDoseMg >= 3000 && drug.genericName.toLowerCase().includes('paracetamol')) {
      overdoseRiskFlags += 1;
      alerts.push({
        type: 'overdose',
        severity: 'high',
        title: `${drug.genericName} daily dose may be high`,
        recommendation: 'Validate total daily dose and liver-risk profile urgently.',
      });
    }
  });

  Array.from(activeTherapyClasses.entries()).forEach(([therapyClass, medicines]) => {
    if (medicines.length > 1) {
      alerts.push({
        type: 'duplicate-therapy',
        severity: 'moderate',
        title: `Multiple medicines from ${therapyClass}`,
        recommendation: 'Check whether combination therapy is intentional or duplicative.',
      });
    }
  });

  const interactions = checkDrugInteractions(safeMedicines) || [];
  interactions.forEach((interaction) => {
    alerts.push({
      type: 'interaction',
      severity: interaction.severity,
      title: `${interaction.medicines.join(' + ')} interaction`,
      recommendation: interaction.effect,
    });
  });

  const adherenceRisk = safeHistory.length >= 3 ? 12 : 0;
  const foodRisk = foodPrecautions.perMedicine.reduce((sum, item) => {
    const hasAlcoholWarning = String(item.guidance.alcoholWarning || '').toLowerCase().includes('avoid');
    return sum + (hasAlcoholWarning ? 4 : 1);
  }, 0);
  const interactionRisk = interactions.reduce((sum, item) => {
    if (item.severity === 'high') {
      return sum + 30;
    }
    if (item.severity === 'moderate') {
      return sum + 18;
    }
    return sum + 8;
  }, 0);

  const alertRisk = alerts.reduce((sum, item) => {
    if (item.severity === 'high') {
      return sum + 22;
    }
    if (item.severity === 'moderate') {
      return sum + 12;
    }
    return sum + 4;
  }, 0);

  const riskScore = Math.min(100, 18 + interactionRisk + alertRisk + adherenceRisk + foodRisk + overdoseRiskFlags * 10);

  const monitoringChecklist = [
    'Confirm allergies and chronic conditions',
    'Verify dose, timing, and route',
    'Reconcile against current medicine history',
    'Review price and substitute opportunities before checkout',
    ...(foodPrecautions.aggregated.mealTiming.length ? ['Reinforce meal timing and hydration advice'] : []),
  ];

  return {
    alerts,
    interactions,
    foodPrecautions,
    monitoringChecklist,
    riskScore,
    riskLabel: summarizeRiskLevel(riskScore),
  };
}
