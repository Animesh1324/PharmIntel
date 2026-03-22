/**
 * Database Utilities - Drug Interaction Management
 * Functions for managing drug interactions and compatibility checks
 */

import type { DrugInteraction } from '../models';

// Type definitions
export interface InteractionCache {
  interactions: DrugInteraction[];
  score: number;
  cachedAt?: string;
}

// In-memory storage for interactions
const interactionStore: Map<string, DrugInteraction> = new Map();
const interactionCache: Map<string, InteractionCache> = new Map();

function getCacheKey(medicineIDs: string[]): string {
  return [...medicineIDs].sort().join('|');
}

// ============================================
// 1. INTERACTION STORAGE & RETRIEVAL
// ============================================

/**
 * Create or update a drug interaction record
 */
export function createOrUpdateInteraction(interaction: DrugInteraction): void {
  const key = getInteractionKey(interaction.drugA, interaction.drugB);
  interactionStore.set(key, { ...interaction });
  // Invalidate cache for this pair
  invalidateInteractionCache(interaction.drugA, interaction.drugB);
}

/**
 * Get interaction between two medicines
 */
export function getInteraction(medicine1ID: string, medicine2ID: string): DrugInteraction | undefined {
  const key = getInteractionKey(medicine1ID, medicine2ID);
  return interactionStore.get(key);
}

/**
 * Get all interactions for a medicine
 */
export function getMedicineInteractions(medicineID: string): DrugInteraction[] {
  return Array.from(interactionStore.values()).filter(
    (i) => i.drugA === medicineID || i.drugB === medicineID
  );
}

/**
 * Get critical interactions (severity >= 'high')
 */
export function getCriticalInteractions(medicineID: string): DrugInteraction[] {
  const severityLevels = ['critical', 'high'];
  return getMedicineInteractions(medicineID).filter(
    (i) => severityLevels.includes(i.severity)
  );
}

/**
 * Helper: Generate consistent interaction key
 */
function getInteractionKey(med1: string, med2: string): string {
  const sorted = [med1, med2].sort();
  return `${sorted[0]}|${sorted[1]}`;
}

// ============================================
// 2. INTERACTION ANALYSIS
// ============================================

/**
 * Check all interactions for a medicine list
 */
export function checkInteractionMatrix(medicineIDs: string[]): DrugInteraction[] {
  const interactions: DrugInteraction[] = [];

  for (let i = 0; i < medicineIDs.length; i++) {
    for (let j = i + 1; j < medicineIDs.length; j++) {
      const med1 = medicineIDs[i];
      const med2 = medicineIDs[j];
      if (med1 && med2) {
        const interaction = getInteraction(med1, med2);
        if (interaction) {
          interactions.push(interaction);
        }
      }
    }
  }

  return interactions;
}

/**
 * Get severity-grouped interactions
 */
export function getInteractionsBySeverity(
  medicineIDs: string[]
): Map<string, DrugInteraction[]> {
  const interactions = checkInteractionMatrix(medicineIDs);
  const grouped = new Map<string, DrugInteraction[]>();

  ['critical', 'high', 'moderate', 'mild'].forEach((severity) => {
    grouped.set(
      severity,
      interactions.filter((i) => i.severity === severity)
    );
  });

  return grouped;
}

/**
 * Get interaction score (0-100, higher = more problematic)
 */
export function calculateInteractionScore(medicineIDs: string[]): number {
  const interactions = checkInteractionMatrix(medicineIDs);

  const severityWeights = {
    critical: 25,
    high: 15,
    moderate: 8,
    mild: 2,
  };

  const score = interactions.reduce((total, interaction) => {
    return total + (severityWeights[interaction.severity as keyof typeof severityWeights] || 0);
  }, 0);

  return Math.min(score, 100);
}

/**
 * Analyze interaction onset and duration
 */
export function getInteractionTimeline(
  interaction: DrugInteraction
): { onset: string; duration: string } {
  const onsetDays = interaction.details?.onsetInDays;
  const durationDays = interaction.details?.durationInDays;

  let onset = 'Unknown';
  if (onsetDays && onsetDays.min === onsetDays.max && onsetDays.min <= 1) {
    onset = 'Immediate (< 1 day)';
  } else if (onsetDays) {
    onset = `${onsetDays.min}-${onsetDays.max} days`;
  }

  let duration = 'Unknown';
  if (durationDays) {
    if (durationDays.min === durationDays.max) {
      duration = `${durationDays.min} days`;
    } else {
      duration = `${durationDays.min}-${durationDays.max} days`;
    }
  }

  return { onset, duration };
}

// ============================================
// 3. INTERACTION RECOMMENDATIONS
// ============================================

/**
 * Get management recommendations for interaction
 */
export function getInteractionManagement(
  interaction: DrugInteraction
): { recommendation: string; action: string } {
  switch (interaction.management) {
    case 'avoid':
      return {
        recommendation: 'These medicines should NOT be taken together',
        action: 'Consult healthcare provider for alternative options',
      };
    case 'monitor':
      return {
        recommendation: 'Close monitoring required when taken together',
        action: 'Monitor for symptoms; report to healthcare provider',
      };
    case 'adjust_dose':
      return {
        recommendation: 'Dose adjustment may be needed',
        action: 'Healthcare provider should adjust dosage',
      };
    case 'separate_timing':
      return {
        recommendation: 'Must be taken at different times',
        action: `Take ${interaction.details?.separationTime || 0}hours apart`,
      };
    default:
      return { recommendation: 'No specific management needed', action: 'Continue as prescribed' };
  }
}

/**
 * Get clinical significance of interaction
 */
export function getInteractionClinicalSignificance(
  interaction: DrugInteraction
): string[] {
  const significance = [];

  if (interaction.details?.affectedSystems && interaction.details.affectedSystems.length > 0) {
    significance.push(`Affects: ${interaction.details.affectedSystems.join(', ')}`);
  }

  if (interaction.probability === 'documented') {
    significance.push('Well-documented in clinical literature');
  } else if (interaction.probability === 'theoretical') {
    significance.push('Theoretical risk - monitor closely');
  }

  if (interaction.reversibility === 'irreversible') {
    significance.push('⚠️ Effects may be irreversible');
  }

  return significance;
}

// ============================================
// 4. INTERACTION CACHING & OPTIMIZATION
// ============================================

/**
 * Cache interaction check results
 */
export function cacheInteractionCheck(
  medicineIDs: string[],
  result: InteractionCache
): void {
  const key = getCacheKey(medicineIDs);
  interactionCache.set(key, {
    ...result,
    cachedAt: new Date().toISOString(),
  });
}

/**
 * Get cached interaction check
 */
export function getCachedInteractionCheck(medicineIDs: string[]): InteractionCache | undefined {
  const key = getCacheKey(medicineIDs);
  const cached = interactionCache.get(key);

  // Invalidate cache if older than 24 hours
  if (cached && cached.cachedAt) {
    const cacheAge = Date.now() - new Date(cached.cachedAt).getTime();
    if (cacheAge > 24 * 60 * 60 * 1000) {
      interactionCache.delete(key);
      return undefined;
    }
  }

  return cached;
}

/**
 * Invalidate interaction cache for a pair
 */
export function invalidateInteractionCache(medicine1ID: string, medicine2ID: string): void {
  const targets = new Set([medicine1ID, medicine2ID]);

  for (const [key] of interactionCache) {
    const meds = key.split('|');
    if (meds.some((med) => targets.has(med))) {
      interactionCache.delete(key);
    }
  }
}

/**
 * Clear all interaction caches
 */
export function clearInteractionCache(): void {
  interactionCache.clear();
}

// ============================================
// 5. INTERACTION DETAILS & MECHANISMS
// ============================================

/**
 * Get detailed mechanism of interaction
 */
export function getInteractionMechanism(interaction: DrugInteraction): string {
  const mechanisms: string[] = [];

  if (interaction.details?.mechanism) {
    mechanisms.push(interaction.details.mechanism);
  }

  const pharmacokinetic: string[] = [];

  if (interaction.details?.pharmacokinetic?.includes('absorption')) {
    pharmacokinetic.push('decreased absorption');
  }
  if (interaction.details?.pharmacokinetic?.includes('metabolism')) {
    pharmacokinetic.push('altered metabolism');
  }
  if (interaction.details?.pharmacokinetic?.includes('elimination')) {
    pharmacokinetic.push('reduced elimination');
  }

  if (pharmacokinetic.length > 0) {
    mechanisms.push(`Pharmacokinetic mechanism: ${pharmacokinetic.join(', ')}`);
  }

  return mechanisms.join('; ') || 'Mechanism not fully understood';
}

/**
 * Get substrate/inhibitor information
 */
export function getEnzymeInteractionInfo(
  interaction: DrugInteraction
): {
  substrates: string[];
  inhibitors: string[];
  inducers: string[];
} {
  return {
    substrates: interaction.details?.enzymeSubstrates || [],
    inhibitors: interaction.details?.enzymeInhibitors || [],
    inducers: interaction.details?.enzymeInducers || [],
  };
}

/**
 * Get lab monitoring recommendations
 */
export function getLabMonitoringRecommendations(interaction: DrugInteraction): string[] {
  const recommendations: string[] = [];

  if (interaction.details?.labMonitoring?.tests && interaction.details.labMonitoring.tests.length > 0) {
    recommendations.push(...interaction.details.labMonitoring.tests);
  }

  // Add standard recommendations based on severity
  if (interaction.severity === 'contraindicated' || interaction.severity === 'high') {
    if (!recommendations.includes('Full metabolic panel')) {
      recommendations.push('Full metabolic panel - baseline and weekly');
    }
  }

  return recommendations;
}

export default {
  createOrUpdateInteraction,
  getInteraction,
  getMedicineInteractions,
  getCriticalInteractions,
  checkInteractionMatrix,
  getInteractionsBySeverity,
  calculateInteractionScore,
  getInteractionTimeline,
  getInteractionManagement,
  getInteractionClinicalSignificance,
  cacheInteractionCheck,
  getCachedInteractionCheck,
  invalidateInteractionCache,
  clearInteractionCache,
  getInteractionMechanism,
  getEnzymeInteractionInfo,
  getLabMonitoringRecommendations,
};
