import { getDrugById } from './DrugInfoEngine.js';

export function evaluateInteractionPair(primaryMedicine, secondaryMedicine) {
  const primaryDrug = getDrugById(primaryMedicine.drugId || primaryMedicine.id);
  const secondaryDrug = getDrugById(secondaryMedicine.drugId || secondaryMedicine.id);

  if (!primaryDrug || !secondaryDrug) {
    return null;
  }

  const directMatch = (primaryDrug.interactions || []).find(
    (interaction) => interaction.drugId === secondaryDrug.id
  );
  const reverseMatch = (secondaryDrug.interactions || []).find(
    (interaction) => interaction.drugId === primaryDrug.id
  );

  const interaction = directMatch || reverseMatch;
  if (!interaction) {
    return null;
  }

  return {
    medicines: [primaryDrug.genericName, secondaryDrug.genericName],
    severity: interaction.severity,
    effect: interaction.effect,
  };
}

export function checkDrugInteractions(medicines = []) {
  const interactions = [];

  for (let index = 0; index < medicines.length; index += 1) {
    for (let secondIndex = index + 1; secondIndex < medicines.length; secondIndex += 1) {
      const result = evaluateInteractionPair(medicines[index], medicines[secondIndex]);
      if (result) {
        interactions.push(result);
      }
    }
  }

  return interactions;
}
