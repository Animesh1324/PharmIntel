/**
 * Market Intelligence Service
 * Provides segment analysis, manufacturer comparisons, and trending class identification
 */

interface Medicine {
  id: number;
  name: string;
  category: string;
  manufacturer: string;
  segment: string;
  isTrending: boolean;
  riskPatterns: string[];
  dosage: string;
}

interface SegmentInsight {
  segment: string;
  totalMedicines: number;
  categories: string[];
  manufacturers: string[];
  manufacturers_count: number;
  trendingCount: number;
  topCategories: Array<{ category: string; count: number }>;
}

interface ManufacturerComparison {
  manufacturer: string;
  medicineCount: number;
  categories: string[];
  segments: string[];
  trendingMedicines: number;
  averageRiskPatterns: number;
}

interface TrendingClass {
  category: string;
  trendingCount: number;
  totalCount: number;
  trendPercentage: number;
  medicines: Array<{ id: number; name: string; manufacturer: string }>;
}

// Cache for aggregation results (simple in-memory cache)
const segmentCache = new Map<string, SegmentInsight>();
const manufacturerCache = new Map<string, ManufacturerComparison>();

/**
 * Get insights about a specific market segment (OTC vs Rx vs Controlled)
 * Returns: count, distribution, trending status, dominant categories
 */
export function getSegmentInsight(
  medicineList: Medicine[],
  segment: string
): SegmentInsight | null {
  // Check cache first
  if (segmentCache.has(segment)) {
    return segmentCache.get(segment)!;
  }

  const segmentMedicines = medicineList.filter(m => m.segment === segment);
  if (segmentMedicines.length === 0) {
    return null;
  }

  // Extract unique categories and manufacturers
  const categories = Array.from(
    new Set(segmentMedicines.map(m => m.category))
  );
  const manufacturers = Array.from(
    new Set(segmentMedicines.map(m => m.manufacturer))
  );

  // Count trending medicines
  const trendingCount = segmentMedicines.filter(m => m.isTrending).length;

  // Top categories by frequency
  const categoryFrequency = new Map<string, number>();
  segmentMedicines.forEach(m => {
    categoryFrequency.set(m.category, (categoryFrequency.get(m.category) || 0) + 1);
  });

  const topCategories = Array.from(categoryFrequency.entries())
    .map(([category, count]) => ({ category, count }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 5);

  const insight: SegmentInsight = {
    segment,
    totalMedicines: segmentMedicines.length,
    categories,
    manufacturers,
    manufacturers_count: manufacturers.length,
    trendingCount,
    topCategories,
  };

  // Cache the result
  segmentCache.set(segment, insight);
  return insight;
}

/**
 * Get all segments with their insights
 */
export function getAllSegmentInsights(
  medicineList: Medicine[]
): SegmentInsight[] {
  const uniqueSegments = Array.from(new Set(medicineList.map(m => m.segment)));
  return uniqueSegments
    .map(segment => getSegmentInsight(medicineList, segment)!)
    .filter(insight => insight !== null)
    .sort((a, b) => b.totalMedicines - a.totalMedicines);
}

/**
 * Compare medicines from the same manufacturer
 * Returns manufacturer profile and product distribution
 */
export function getManufacturerComparison(
  medicineList: Medicine[],
  manufacturer: string
): ManufacturerComparison | null {
  // Check cache first
  if (manufacturerCache.has(manufacturer)) {
    return manufacturerCache.get(manufacturer)!;
  }

  const manufacturerMedicines = medicineList.filter(
    m => m.manufacturer === manufacturer
  );

  if (manufacturerMedicines.length === 0) {
    return null;
  }

  // Extract distribution metrics
  const categories = Array.from(
    new Set(manufacturerMedicines.map(m => m.category))
  );
  const segments = Array.from(
    new Set(manufacturerMedicines.map(m => m.segment))
  );
  const trendingMedicines = manufacturerMedicines.filter(m => m.isTrending).length;

  // Average risk patterns per medicine
  const totalRiskPatterns = manufacturerMedicines.reduce(
    (sum, m) => sum + m.riskPatterns.length,
    0
  );
  const averageRiskPatterns =
    totalRiskPatterns / manufacturerMedicines.length;

  const comparison: ManufacturerComparison = {
    manufacturer,
    medicineCount: manufacturerMedicines.length,
    categories,
    segments,
    trendingMedicines,
    averageRiskPatterns: Math.round(averageRiskPatterns * 100) / 100,
  };

  // Cache the result
  manufacturerCache.set(manufacturer, comparison);
  return comparison;
}

/**
 * Get all manufacturers with their comparison data
 */
export function getAllManufacturerComparisons(
  medicineList: Medicine[]
): ManufacturerComparison[] {
  const uniqueManufacturers = Array.from(
    new Set(medicineList.map(m => m.manufacturer))
  );

  return uniqueManufacturers
    .map(manufacturer => getManufacturerComparison(medicineList, manufacturer)!)
    .filter(comparison => comparison !== null)
    .sort((a, b) => b.medicineCount - a.medicineCount);
}

/**
 * Identify trending drug classes based on isTrending flag
 * Returns classes ranked by trending percentage
 */
export function getTrendingClasses(
  medicineList: Medicine[]
): TrendingClass[] {
  const categoryStats = new Map<string, {
    total: number;
    trending: number;
    medicines: Array<{ id: number; name: string; manufacturer: string }>;
  }>();

  // Aggregate by category
  medicineList.forEach(medicine => {
    if (!categoryStats.has(medicine.category)) {
      categoryStats.set(medicine.category, {
        total: 0,
        trending: 0,
        medicines: [],
      });
    }

    const stat = categoryStats.get(medicine.category)!;
    stat.total += 1;
    if (medicine.isTrending) {
      stat.trending += 1;
    }
    stat.medicines.push({
      id: medicine.id,
      name: medicine.name,
      manufacturer: medicine.manufacturer,
    });
  });

  // Convert to TrendingClass array and rank by trend percentage
  return Array.from(categoryStats.entries())
    .map(([category, stat]) => ({
      category,
      trendingCount: stat.trending,
      totalCount: stat.total,
      trendPercentage: Math.round((stat.trending / stat.total) * 100),
      medicines: stat.medicines,
    }))
    .sort((a, b) => b.trendPercentage - a.trendPercentage);
}

/**
 * Get top trending categories (dynamic ranking)
 * Useful for featured displays or recommendations
 */
export function getTopTrendingCategories(
  medicineList: Medicine[],
  limit: number = 5
): TrendingClass[] {
  return getTrendingClasses(medicineList)
    .filter(tc => tc.trendingCount > 0)
    .slice(0, limit);
}

/**
 * Compare segment performance across manufacturers
 * Returns: which manufacturers dominate which segments
 */
export function analyzeSegmentByManufacturer(medicineList: Medicine[]): {
  segment: string;
  dominantManufacturer: string;
  medicineCount: number;
  marketShare: number;
}[] {
  const segmentManufacturerMap = new Map<
    string,
    Map<string, number>
  >();

  // Build segment -> manufacturer -> count map
  medicineList.forEach(medicine => {
    if (!segmentManufacturerMap.has(medicine.segment)) {
      segmentManufacturerMap.set(medicine.segment, new Map());
    }

    const manufacturerMap = segmentManufacturerMap.get(medicine.segment)!;
    manufacturerMap.set(
      medicine.manufacturer,
      (manufacturerMap.get(medicine.manufacturer) || 0) + 1
    );
  });

  // Find dominant manufacturer per segment
  const results: {
    segment: string;
    dominantManufacturer: string;
    medicineCount: number;
    marketShare: number;
  }[] = [];

  Array.from(segmentManufacturerMap.entries()).forEach(([segment, manufacturerMap]) => {
    let dominantManufacturer = '';
    let maxCount = 0;

    manufacturerMap.forEach((count, manufacturer) => {
      if (count > maxCount) {
        maxCount = count;
        dominantManufacturer = manufacturer;
      }
    });

    const totalInSegment = Array.from(manufacturerMap.values()).reduce(
      (sum, count) => sum + count,
      0
    );
    const marketShare = Math.round((maxCount / totalInSegment) * 100);

    results.push({
      segment,
      dominantManufacturer,
      medicineCount: maxCount,
      marketShare,
    });
  });

  return results.sort((a, b) => b.marketShare - a.marketShare);
}

/**
 * Get category performance metrics
 * Useful for portfolio analysis
 */
export function getCategoryPerformance(medicineList: Medicine[]): {
  category: string;
  totalMedicines: number;
  trendingPercentage: number;
  averageRiskLevel: number;
  manufacturers: number;
  segmentDistribution: Record<string, number>;
}[] {
  const categoryMetrics = new Map<
    string,
    {
      total: number;
      trending: number;
      totalRisk: number;
      manufacturers: Set<string>;
      segments: Map<string, number>;
    }
  >();

  // Aggregate metrics
  medicineList.forEach(medicine => {
    if (!categoryMetrics.has(medicine.category)) {
      categoryMetrics.set(medicine.category, {
        total: 0,
        trending: 0,
        totalRisk: 0,
        manufacturers: new Set(),
        segments: new Map(),
      });
    }

    const metric = categoryMetrics.get(medicine.category)!;
    metric.total += 1;
    if (medicine.isTrending) metric.trending += 1;
    metric.totalRisk += medicine.riskPatterns.length;
    metric.manufacturers.add(medicine.manufacturer);

    const segmentCount = metric.segments.get(medicine.segment) || 0;
    metric.segments.set(medicine.segment, segmentCount + 1);
  });

  // Convert to result format
  return Array.from(categoryMetrics.entries())
    .map(([category, metric]) => {
      const segmentDistribution: Record<string, number> = {};
      metric.segments.forEach((count, segment) => {
        segmentDistribution[segment] = count;
      });

      return {
        category,
        totalMedicines: metric.total,
        trendingPercentage: Math.round((metric.trending / metric.total) * 100),
        averageRiskLevel: Math.round((metric.totalRisk / metric.total) * 100) / 100,
        manufacturers: metric.manufacturers.size,
        segmentDistribution,
      };
    })
    .sort((a, b) => b.totalMedicines - a.totalMedicines);
}

/**
 * Clear caches (useful after data refresh)
 */
export function clearMarketIntelligenceCache(): void {
  segmentCache.clear();
  manufacturerCache.clear();
}
