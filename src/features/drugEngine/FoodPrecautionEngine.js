import foodInteractionDB from '../../db/data/foodInteractionDB.json';

function fallbackGuidance(medicine) {
  return {
    drugId: medicine.drugId || medicine.id || 'unknown',
    foodAdvisory: 'Follow meal timing exactly as prescribed and avoid abrupt diet changes.',
    alcoholWarning: 'Avoid or minimize alcohol unless your clinician confirms safety.',
    milkInteraction: 'No specific interaction recorded in local database.',
    citrusInteraction: 'No specific interaction recorded in local database.',
    spicyFoodWarning: 'Use moderation if medicine causes acidity or gastric discomfort.',
    caffeineWarning: 'Monitor symptoms if caffeine worsens palpitations or anxiety.',
    fastingWarning: 'Do not skip prescribed doses; align medicine timing with meals when advised.',
    recommendedFoods: ['Balanced meals', 'Fiber-rich foods'],
    avoidFoods: ['Ultra-processed high-sugar foods'],
    hydrationAdvice: 'Maintain regular hydration unless fluid restriction is advised.',
    mealTiming: medicine.mealTiming || 'as prescribed',
    lifestylePrecautions: ['Monitor symptom changes', 'Seek review if side effects worsen'],
  };
}

export function getFoodPrecautionByDrugId(drugId) {
  if (!drugId) {
    return null;
  }

  return foodInteractionDB.find((entry) => entry.drugId === drugId) || null;
}

export function buildPrescriptionFoodPrecautions(mappedMedicines = []) {
  const perMedicine = mappedMedicines.map((medicine) => {
    const record = getFoodPrecautionByDrugId(medicine.drugId) || fallbackGuidance(medicine);
    return {
      medicine: medicine.displayName || medicine.genericName || medicine.name,
      drugId: medicine.drugId || medicine.id,
      guidance: record,
    };
  });

  const avoidFoods = new Set();
  const recommendedFoods = new Set();
  const lifestylePrecautions = new Set();
  const mealTiming = [];

  perMedicine.forEach((entry) => {
    (entry.guidance.avoidFoods || []).forEach((item) => avoidFoods.add(item));
    (entry.guidance.recommendedFoods || []).forEach((item) => recommendedFoods.add(item));
    (entry.guidance.lifestylePrecautions || []).forEach((item) => lifestylePrecautions.add(item));
    if (entry.guidance.mealTiming) {
      mealTiming.push(`${entry.medicine}: ${entry.guidance.mealTiming}`);
    }
  });

  const summary = [
    `Avoid: ${Array.from(avoidFoods).slice(0, 5).join(', ') || 'no major diet restrictions recorded.'}`,
    `Prefer: ${Array.from(recommendedFoods).slice(0, 5).join(', ') || 'balanced meals and hydration.'}`,
    `Lifestyle: ${Array.from(lifestylePrecautions).slice(0, 5).join(', ') || 'monitor tolerability and follow schedule.'}`,
  ].join(' ');

  return {
    perMedicine,
    aggregated: {
      avoidFoods: Array.from(avoidFoods),
      recommendedFoods: Array.from(recommendedFoods),
      lifestylePrecautions: Array.from(lifestylePrecautions),
      mealTiming,
      summary,
    },
  };
}
