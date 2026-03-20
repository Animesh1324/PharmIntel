/**
 * AI Insights Service
 * Generates medical insights without clinical data - based on categorization and patterns
 * Provides: why medicine is used, similar medicines, and risk pattern highlighting
 */

interface Medicine {
  id: number;
  name: string;
  category: string;
  uses: string;
  sideEffects: string;
  explanation: string;
  riskPatterns: string[];
  relatedMedicines: number[];
  manufacturer: string;
  segment: string;
  isTrending: boolean;
  dosage: string;
}

interface MedicineInsight {
  medicineId: number;
  medicineName: string;
  explanation: string;
  useCase: string;
  riskHighlights: string[];
}

interface SimilarMedicine {
  id: number;
  name: string;
  category: string;
  similarity_score: number;
  reason: string;
}

/**
 * Calculates similarity score between two medicines based on category and uses overlap
 * Similarity includes: same category, use case overlap, and explicit relations
 */
function calculateSimilarityScore(
  medicine: Medicine,
  candidate: Medicine
): number {
  let score = 0;

  // Category match: strong signal
  if (medicine.category === candidate.category) {
    score += 40;
  }

  // Uses overlap: check for common keywords in use cases
  const usesArray1 = medicine.uses.toLowerCase().split(/[,\s]+/);
  const usesArray2 = candidate.uses.toLowerCase().split(/[,\s]+/);
  const overlap = usesArray1.filter(use => usesArray2.includes(use)).length;
  score += overlap > 0 ? 30 : 0;

  // Explicit relation: predefined similarities
  if (medicine.relatedMedicines.includes(candidate.id)) {
    score += 20;
  }

  // Same segment and trending status
  if (medicine.segment === candidate.segment) {
    score += 5;
  }
  if (medicine.isTrending === candidate.isTrending && medicine.isTrending) {
    score += 5;
  }

  return Math.min(score, 100);
}

/**
 * Extracts the primary use case from a medicine's description
 * Returns the most relevant use from the uses string
 */
function extractPrimaryUseCase(uses: string): string {
  const useCases = uses.split(',').map(use => use.trim());
  return useCases[0] || uses;
}

/**
 * Generate comprehensive insight for a single medicine
 */
export function getInsightExplanation(
  medicine: Medicine
): MedicineInsight {
  return {
    medicineId: medicine.id,
    medicineName: medicine.name,
    explanation: medicine.explanation,
    useCase: extractPrimaryUseCase(medicine.uses),
    riskHighlights: medicine.riskPatterns || [],
  };
}

/**
 * Find similar medicines based on category, uses, and predefined relations
 * Returns medicines ranked by similarity score
 */
export function getSimilarMedicines(
  medicineId: number,
  medicineList: Medicine[],
  count: number = 3
): SimilarMedicine[] {
  const medicine = medicineList.find(m => m.id === medicineId);
  if (!medicine) {
    return [];
  }

  // Calculate similarity scores for all other medicines
  const similarities = medicineList
    .filter(m => m.id !== medicineId)
    .map(candidate => {
      const score = calculateSimilarityScore(medicine, candidate);
      let reason: string;

      if (medicine.category === candidate.category) {
        reason = `Same ${medicine.category} category`;
      } else if (medicine.uses && candidate.uses) {
        const candidateFirstUse = candidate.uses.split(',')[0]?.toLowerCase() || '';
        if (medicine.uses.toLowerCase().includes(candidateFirstUse)) {
          reason = 'Similar use case';
        } else if (medicine.relatedMedicines.includes(candidate.id)) {
          reason = 'Clinically related';
        } else {
          reason = 'Alternative option';
        }
      } else if (medicine.relatedMedicines.includes(candidate.id)) {
        reason = 'Clinically related';
      } else {
        reason = 'Alternative option';
      }

      return {
        id: candidate.id,
        name: candidate.name,
        category: candidate.category,
        similarity_score: score,
        reason,
      };
    })
    .sort((a, b) => b.similarity_score - a.similarity_score)
    .slice(0, count);

  return similarities;
}

/**
 * Get risk patterns for a medicine
 * Returns categorized patterns for user awareness (non-clinical)
 */
export function getRiskPatterns(medicine: Medicine): {
  patterns: string[];
  count: number;
  severity: 'low' | 'medium' | 'high';
} {
  const patterns = medicine.riskPatterns || [];

  // Severity assessment based on pattern count and keywords
  let severity: 'low' | 'medium' | 'high' = 'low';
  if (patterns.length >= 3) {
    severity = 'high';
  } else if (patterns.length >= 2) {
    severity = 'medium';
  }

  // Check for high-risk keywords
  const highRiskKeywords = [
    'dependence',
    'addiction',
    'respiratory',
    'bleeding',
    'colitis',
    'syndrome',
  ];
  if (patterns.some(p =>
    highRiskKeywords.some(keyword => p.toLowerCase().includes(keyword))
  )) {
    severity = 'high';
  }

  return {
    patterns,
    count: patterns.length,
    severity,
  };
}

/**
 * Get trending medicines by category
 * Useful for market intelligence and recommendations
 */
export function getTrendingMedicines(
  medicineList: Medicine[],
  category?: string
): Medicine[] {
  let filtered = medicineList.filter(m => m.isTrending);

  if (category) {
    filtered = filtered.filter(m => m.category === category);
  }

  return filtered.sort((a, b) => {
    // Secondary sort by category for consistency
    if (a.category !== b.category) {
      return a.category.localeCompare(b.category);
    }
    return a.name.localeCompare(b.name);
  });
}

/**
 * Get medicines by category with insight summaries
 * Useful for browsing and discovery
 */
export function getMedicinesByCategory(
  medicineList: Medicine[],
  category: string
): MedicineInsight[] {
  return medicineList
    .filter(m => m.category === category)
    .map(medicine => getInsightExplanation(medicine));
}

/**
 * Search medicines by multiple criteria including explanation text
 * Returns best matches ranked by relevance
 */
export function searchMedicineInsights(
  medicineList: Medicine[],
  searchTerm: string
): MedicineInsight[] {
  const term = searchTerm.toLowerCase();

  const results = medicineList
    .filter(medicine => {
      const searchable = [
        medicine.name,
        medicine.category,
        medicine.uses,
        medicine.explanation,
        medicine.sideEffects,
        ...medicine.riskPatterns,
      ]
        .join(' ')
        .toLowerCase();

      return searchable.includes(term);
    })
    .map(medicine => getInsightExplanation(medicine));

  return results;
}

/**
 * Generate comparison insight between two medicines
 * Returns key differences and similarities
 */
export function compareMedicineInsights(
  medicine1Id: number,
  medicine2Id: number,
  medicineList: Medicine[]
): {
  medicine1: MedicineInsight;
  medicine2: MedicineInsight;
  similarities: string[];
  differences: string[];
} | null {
  const med1 = medicineList.find(m => m.id === medicine1Id);
  const med2 = medicineList.find(m => m.id === medicine2Id);

  if (!med1 || !med2) {
    return null;
  }

  const similarities: string[] = [];
  const differences: string[] = [];

  // Category comparison
  if (med1.category === med2.category) {
    similarities.push(`Both are ${med1.category}`);
  } else {
    differences.push(
      `Different categories: ${med1.category} vs ${med2.category}`
    );
  }

  // Segment comparison
  if (med1.segment === med2.segment) {
    similarities.push(`Both are ${med1.segment} medicines`);
  } else {
    differences.push(`Availability: ${med1.segment} vs ${med2.segment}`);
  }

  // Risk profile
  if (med1.riskPatterns.length !== med2.riskPatterns.length) {
    differences.push(
      `Risk profile: ${med1.riskPatterns.length} patterns vs ${med2.riskPatterns.length} patterns`
    );
  }

  // Dosage
  if (med1.dosage !== med2.dosage) {
    differences.push(`Dosage: ${med1.dosage} vs ${med2.dosage}`);
  }

  return {
    medicine1: getInsightExplanation(med1),
    medicine2: getInsightExplanation(med2),
    similarities,
    differences,
  };
}
