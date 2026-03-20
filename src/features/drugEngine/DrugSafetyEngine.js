import { summarizeRiskLevel } from '../../utils/formatUtils.js';
import { getDrugById } from './DrugInfoEngine.js';
import { checkDrugInteractions } from './DrugInteractionChecker.js';

export function analyzeDrugSafety({ mappedMedicines = [], patientProfile = {}, history = [] } = {}) {
  const alerts = [];
  const activeTherapyClasses = new Map();

  mappedMedicines.forEach((medicine) => {
    const drug = getDrugById(medicine.drugId || medicine.id);
    if (!drug) {
      return;
    }

    const therapyClass = drug.therapyClass || 'Unknown';
    activeTherapyClasses.set(therapyClass, [...(activeTherapyClasses.get(therapyClass) || []), drug.genericName]);

    const allergyConflict = (patientProfile.allergies || []).some((allergy) =>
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

    if (patientProfile.age >= 65 && drug.sideEffects?.serious?.length) {
      alerts.push({
        type: 'geriatric',
        severity: 'moderate',
        title: `${drug.genericName} needs closer monitoring in older adults`,
        recommendation: 'Review dosing, renal function, and fall-risk before continuation.',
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

  const interactions = checkDrugInteractions(mappedMedicines);
  interactions.forEach((interaction) => {
    alerts.push({
      type: 'interaction',
      severity: interaction.severity,
      title: `${interaction.medicines.join(' + ')} interaction`,
      recommendation: interaction.effect,
    });
  });

  const adherenceRisk = history.length >= 3 ? 12 : 0;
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

  const riskScore = Math.min(100, 18 + interactionRisk + alertRisk + adherenceRisk);

  return {
    alerts,
    interactions,
    monitoringChecklist: [
      'Confirm allergies and chronic conditions',
      'Verify dose, timing, and route',
      'Reconcile against current medicine history',
      'Review price and substitute opportunities before checkout',
    ],
    riskScore,
    riskLabel: summarizeRiskLevel(riskScore),
  };
}
