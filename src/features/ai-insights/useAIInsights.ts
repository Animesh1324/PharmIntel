import { useMemo } from 'react';
import { type Medicine } from '../medicine-search/useMedicineSearch';

export interface MedicineInsight {
  whyUsed: string;
  riskHighlights: string[];
  commonAlternatives: string[];
  usageCategory: string;
  isOTC: boolean;
  isTrending: boolean;
}

/**
 * Hook to generate AI-augmented insights about medicines
 * Analyzes patterns from medicine data without relying on external AI
 */
export const useAIInsights = (medicine: Medicine | null): MedicineInsight | null => {
  return useMemo(() => {
    if (!medicine) return null;

    // Parse uses to extract primary use cases (with fallback)
    const uses = medicine.uses ? medicine.uses.split(',').map((u) => u.trim()) : ['Unknown use'];
    const primaryUse = uses[0] || 'Unknown use';

    // Categorize usage patterns
    const usageCategory = categorizeUsage(medicine.category || 'General');

    // Extract most critical risk patterns (take first 2-3 most important)
    const riskHighlights = prioritizeRisks(medicine.riskPatterns || []);

    // Get common alternatives based on category
    const commonAlternatives = getCommonAlternatives(medicine.category || 'General');

    return {
      whyUsed: generateWhyUsedSummary(primaryUse, medicine.explanation || medicine.uses || 'No explanation available'),
      riskHighlights,
      commonAlternatives,
      usageCategory,
      isOTC: medicine.segment === 'OTC',
      isTrending: medicine.isTrending ?? false,
    };
  }, [medicine]);
};

/**
 * Categorize medicine by its type for contextual insights
 */
function categorizeUsage(category: string): string {
  const categoryMap: Record<string, string> = {
    Analgesics: 'Pain Management',
    NSAIDs: 'Anti-Inflammatory',
    Antibiotics: 'Infection Treatment',
    Antidiabetic: 'Chronic Condition Management',
    Antacids: 'Digestive Health',
    Statins: 'Cardiovascular Health',
    'ACE Inhibitors': 'Cardiovascular Health',
    Diuretics: 'Cardiovascular Health',
    Antidepressants: 'Mental Health',
    Corticosteroids: 'Inflammation Control',
    Anticoagulants: 'Blood Clotting Prevention',
    Anxiolytics: 'Mental Health',
    Thyroid: 'Endocrine Health',
    Sedatives: 'Sleep Aid',
    Antihistamines: 'Allergy Relief',
    'Muscle Relaxants': 'Muscle Health',
  };

  return categoryMap[category] || 'Medication';
}

/**
 * Prioritize risk patterns by severity
 */
function prioritizeRisks(risks: string[]): string[] {
  const severityMap: Record<string, number> = {
    'liver': 1,
    'kidney': 1,
    'heart': 1,
    'bleeding': 2,
    'infection': 2,
    'dependence': 2,
    'overdose': 1,
    'allergy': 2,
    'interaction': 2,
    'pregnancy': 1,
  };

  const scored = risks.map((risk) => {
    let score = 3; // default
    for (const [keyword, priority] of Object.entries(severityMap)) {
      if (risk.toLowerCase().includes(keyword)) {
        score = priority;
        break;
      }
    }
    return { risk, score };
  });

  return scored
    .sort((a, b) => a.score - b.score)
    .slice(0, 3)
    .map((item) => item.risk);
}

/**
 * Generate common alternatives suggestion based on medicine category
 */
function getCommonAlternatives(category: string): string[] {
  const alternatives: Record<string, string[]> = {
    Analgesics: ['Ibuprofen', 'Aspirin', 'Naproxen'],
    NSAIDs: ['Paracetamol', 'Ibuprofen', 'Meloxicam'],
    Antibiotics: ['Amoxicillin', 'Ciprofloxacin', 'Clindamycin', 'Azithromycin'],
    Antidiabetic: ['Metformin', 'Sitagliptin', 'Glipizide'],
    Antacids: ['Omeprazole', 'Pantoprazole', 'Ranitidine'],
    Statins: ['Atorvastatin', 'Simvastatin', 'Rosuvastatin'],
    'ACE Inhibitors': ['Lisinopril', 'Enalapril', 'Ramipril'],
    Diuretics: ['Furosemide', 'Hydrochlorothiazide', 'Spironolactone'],
    Antidepressants: ['Sertraline', 'Escitalopram', 'Paroxetine', 'Duloxetine'],
    Corticosteroids: ['Prednisone', 'Prednisolone', 'Methylprednisolone'],
    Thyroid: ['Levothyroxine', 'Liothyronine'],
    Sedatives: ['Zolpidem', 'Eszopiclone', 'Zaleplon'],
    Antihistamines: ['Loratadine', 'Cetirizine', 'Fexofenadine'],
  };

  return alternatives[category] || [];
}

/**
 * Generate summary of why a medicine is used based on primary use
 */
function generateWhyUsedSummary(primaryUse: string, explanation: string): string {
  // Clean up the explanation for readability
  const summary = explanation
    .replace(/;/g, '.') // Replace semicolons with periods
    .split('.')
    .filter((s) => s.trim().length > 0)
    .slice(0, 2) // Take first 2 sentences
    .join('. ')
    .trim();

  return summary && summary.length > 0
    ? summary
    : `Used for ${primaryUse.toLowerCase()}. Ask your healthcare provider for personalized guidance.`;
}

/**
 * Hook to find related medicines by ID
 */
export const useRelatedMedicines = (
  medicineIds: number[],
  allMedicines: Medicine[]
): Medicine[] => {
  return useMemo(() => {
    const medicineMap = new Map(allMedicines.map((m) => [m.id, m]));
    return medicineIds
      .map((id) => medicineMap.get(id))
      .filter((m): m is Medicine => m !== undefined);
  }, [medicineIds, allMedicines]);
};

/**
 * Hook to find similar medicines by category
 */
export const useSimilarMedicinesByCategory = (
  medicine: Medicine | null,
  allMedicines: Medicine[]
): Medicine[] => {
  return useMemo(() => {
    if (!medicine) return [];

    return allMedicines
      .filter(
        (m) => {
          const relatedMedicines = m.relatedMedicines || [];
          return (
            m.category === medicine.category &&
            m.id !== medicine.id &&
            (relatedMedicines.includes(medicine.id) || relatedMedicines.length === 0)
          );
        }
      )
      .slice(0, 5); // Limit to 5 similar medicines
  }, [medicine, allMedicines]);
};

/**
 * Hook to analyze risk profile of a medicine
 */
export const useRiskAnalysis = (medicine: Medicine | null) => {
  return useMemo(() => {
    if (!medicine) return null;

    const riskPatterns = medicine.riskPatterns || [];
    const riskLevel = riskPatterns.length > 3 ? 'high' : 'moderate';
    const commonRiskCategories = categorizeRisks(riskPatterns);

    return {
      riskLevel,
      riskPatterns,
      riskCategories: commonRiskCategories,
      warnings: generateWarnings(medicine),
    };
  }, [medicine]);
};

/**
 * Categorize risks into common patterns
 */
function categorizeRisks(risks: string[]): string[] {
  const categories = new Set<string>();

  risks.forEach((risk) => {
    const lower = risk.toLowerCase();
    if (lower.includes('liver') || lower.includes('kidney')) categories.add('Organ');
    if (lower.includes('bleeding') || lower.includes('clot')) categories.add('Blood');
    if (lower.includes('allergy')) categories.add('Allergy');
    if (lower.includes('interaction')) categories.add('Drug Interaction');
    if (lower.includes('dependence') || lower.includes('abuse'))
      categories.add('Dependency');
    if (lower.includes('infection')) categories.add('Infection');
    if (lower.includes('pregnant') || lower.includes('pregnancy'))
      categories.add('Pregnancy');
  });

  return Array.from(categories);
}

/**
 * Generate contextual warnings for a medicine
 */
function generateWarnings(medicine: Medicine): string[] {
  const warnings: string[] = [];
  const riskPatterns = medicine.riskPatterns || [];

  if (medicine.segment === 'Rx') {
    warnings.push('Prescription medication: Requires doctor supervision');
  }

  if (riskPatterns.length > 5) {
    warnings.push('Multiple reported risks: Consult healthcare provider');
  }

  if (medicine.isTrending) {
    warnings.push('Currently trending: May indicate emerging usage or concerns');
  }

  const hasSevereRisk = riskPatterns.some(
    (r) =>
      r.toLowerCase().includes('death') ||
      r.toLowerCase().includes('severe') ||
      r.toLowerCase().includes('critical')
  );

  if (hasSevereRisk) {
    warnings.push('Serious adverse effects reported: Immediate medical consultation');
  }

  return warnings;
}
