import { useMemo } from 'react';
import { type Medicine } from '../medicine-search/useMedicineSearch';

// ============================================
// MARKET INTELLIGENCE TYPES
// ============================================

export interface SegmentInsight {
  segmentType: 'OTC' | 'Rx';
  totalCount: number;
  percentage: number;
  commonCategories: string[];
  topManufacturers: string[];
  averageRiskLevel: 'low' | 'moderate' | 'high';
  description: string;
}

export interface ManufacturerInsight {
  manufacturer: string;
  medicineCount: number;
  categories: string[];
  segments: ('OTC' | 'Rx')[];
  trendingPercentage: number;
  averageRiskLevel: 'low' | 'moderate' | 'high';
}

export interface TrendingClass {
  category: string;
  trendingCount: number;
  totalCount: number;
  trendingPercentage: number;
  medicines: Medicine[];
  topManufacturer: string;
  description: string;
}

export interface MarketOverview {
  totalMedicines: number;
  otcPercentage: number;
  rxPercentage: number;
  trendingCount: number;
  topCategories: TrendingClass[];
  topManufacturers: string[];
  marketGrowthTrend: 'rising' | 'stable' | 'declining';
}

// ============================================
// HOOKS
// ============================================

/**
 * Hook to get market insights for a specific segment (OTC or Rx)
 */
export const useSegmentInsight = (
  segment: 'OTC' | 'Rx',
  allMedicines: Medicine[]
): SegmentInsight | null => {
  return useMemo(() => {
    if (!allMedicines.length) return null;

    const segmentMedicines = allMedicines.filter((m) => m.segment === segment);
    if (segmentMedicines.length === 0) return null;

    const totalCount = segmentMedicines.length;
    const percentage = Math.round((totalCount / allMedicines.length) * 100);

    // Get common categories in this segment
    const categoryMap = new Map<string, number>();
    segmentMedicines.forEach((m) => {
      const cat = m.category || 'Other';
      categoryMap.set(cat, (categoryMap.get(cat) || 0) + 1);
    });

    const commonCategories = Array.from(categoryMap.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5)
      .map(([cat]) => cat);

    // Get top manufacturers
    const manufacturerMap = new Map<string, number>();
    segmentMedicines.forEach((m) => {
      const mfg = m.manufacturer || 'Unknown';
      manufacturerMap.set(mfg, (manufacturerMap.get(mfg) || 0) + 1);
    });

    const topManufacturers = Array.from(manufacturerMap.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5)
      .map(([mfg]) => mfg);

    // Calculate average risk level
    const avgRiskScore = segmentMedicines.reduce((sum, m) => {
      const risks = m.riskPatterns || [];
      return sum + risks.length;
    }, 0) / totalCount;

    const averageRiskLevel =
      avgRiskScore > 4 ? 'high' : avgRiskScore > 2 ? 'moderate' : 'low';

    const description =
      segment === 'OTC'
        ? `Over-the-counter medicines available without prescription. ${totalCount} medicines in this segment, commonly used for ${commonCategories[0] || 'general health'}.`
        : `Prescription-only medicines requiring doctor authorization. ${totalCount} medicines in this segment, primarily for ${commonCategories[0] || 'treating specific conditions'}.`;

    return {
      segmentType: segment,
      totalCount,
      percentage,
      commonCategories,
      topManufacturers,
      averageRiskLevel,
      description,
    };
  }, [segment, allMedicines]);
};

/**
 * Hook to get insights for a specific manufacturer
 */
export const useManufacturerInsight = (
  manufacturerName: string,
  allMedicines: Medicine[]
): ManufacturerInsight | null => {
  return useMemo(() => {
    if (!allMedicines.length || !manufacturerName) return null;

    const medicines = allMedicines.filter((m) => m.manufacturer === manufacturerName);
    if (medicines.length === 0) return null;

    // Get categories (filter undefined explicitly)
    const categories = Array.from(
      new Set(medicines.map((m) => m.category).filter((cat): cat is string => !!cat))
    );

    // Get segments
    const segments = Array.from(
      new Set(medicines.map((m) => m.segment || 'OTC').filter((s): s is 'OTC' | 'Rx' => !!s))
    ) as ('OTC' | 'Rx')[];

    // Calculate trending percentage
    const trendingCount = medicines.filter((m) => m.isTrending).length;
    const trendingPercentage = Math.round((trendingCount / medicines.length) * 100);

    // Average risk level
    const avgRiskScore = medicines.reduce((sum, m) => {
      const risks = m.riskPatterns || [];
      return sum + risks.length;
    }, 0) / medicines.length;

    const averageRiskLevel =
      avgRiskScore > 4 ? 'high' : avgRiskScore > 2 ? 'moderate' : 'low';

    return {
      manufacturer: manufacturerName,
      medicineCount: medicines.length,
      categories,
      segments,
      trendingPercentage,
      averageRiskLevel,
    };
  }, [manufacturerName, allMedicines]);
};

/**
 * Hook to get trending drug classes/categories
 */
export const useTrendingClasses = (allMedicines: Medicine[]): TrendingClass[] => {
  return useMemo(() => {
    if (!allMedicines.length) return [];

    const categoryMap = new Map<string, Medicine[]>();

    // Group medicines by category
    allMedicines.forEach((m) => {
      const cat = m.category || 'Other';
      if (!categoryMap.has(cat)) {
        categoryMap.set(cat, []);
      }
      categoryMap.get(cat)!.push(m);
    });

    // Transform to TrendingClass with trending count
    const trendingClasses: TrendingClass[] = Array.from(categoryMap.entries())
      .map(([category, medicines]) => {
        const trendingCount = medicines.filter((m) => m.isTrending).length;
        const trendingPercentage = Math.round((trendingCount / medicines.length) * 100);

        // Get top manufacturer in this class
        const manufacturerMap = new Map<string, number>();
        medicines.forEach((m) => {
          const mfg = m.manufacturer || 'Unknown';
          manufacturerMap.set(mfg, (manufacturerMap.get(mfg) || 0) + 1);
        });

        const topManufacturer = Array.from(manufacturerMap.entries()).sort(
          (a, b) => b[1] - a[1]
        )[0]?.[0] || 'Various';

        return {
          category,
          trendingCount,
          totalCount: medicines.length,
          trendingPercentage,
          medicines,
          topManufacturer,
          description: `${category} class has ${trendingCount} trending medicine${trendingCount !== 1 ? 's' : ''} out of ${medicines.length} total.`,
        };
      })
      .sort((a, b) => b.trendingPercentage - a.trendingPercentage);

    return trendingClasses;
  }, [allMedicines]);
};

/**
 * Hook to get overall market overview
 */
export const useMarketOverview = (allMedicines: Medicine[]): MarketOverview => {
  return useMemo(() => {
    const totalMedicines = allMedicines.length;
    const otcCount = allMedicines.filter((m) => m.segment === 'OTC').length;
    const trendingCount = allMedicines.filter((m) => m.isTrending).length;

    const otcPercentage = totalMedicines > 0 ? Math.round((otcCount / totalMedicines) * 100) : 0;
    const rxPercentage = 100 - otcPercentage;

    // Get top categories (sorted by trending)
    const categoryMap = new Map<string, { total: number; trending: number }>();
    allMedicines.forEach((m) => {
      const cat = m.category || 'Other';
      const current = categoryMap.get(cat) || { total: 0, trending: 0 };
      categoryMap.set(cat, {
        total: current.total + 1,
        trending: current.trending + (m.isTrending ? 1 : 0),
      });
    });

    const topCategories = Array.from(categoryMap.entries())
      .map(([category, data]) => ({
        category,
        trendingCount: data.trending,
        totalCount: data.total,
        trendingPercentage: Math.round((data.trending / data.total) * 100),
        medicines: allMedicines.filter((m) => m.category === category),
        topManufacturer: 'Various',
        description: `${category} has ${data.trending} trending medicine${data.trending !== 1 ? 's' : ''}.`,
      }))
      .sort((a, b) => b.trendingPercentage - a.trendingPercentage)
      .slice(0, 5);

    // Get top manufacturers
    const manufacturerMap = new Map<string, number>();
    allMedicines.forEach((m) => {
      const mfg = m.manufacturer || 'Unknown';
      manufacturerMap.set(mfg, (manufacturerMap.get(mfg) || 0) + 1);
    });

    const topManufacturers = Array.from(manufacturerMap.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5)
      .map(([mfg]) => mfg);

    // Determine market trend
    const trendingPercentage = totalMedicines > 0 ? Math.round((trendingCount / totalMedicines) * 100) : 0;
    const marketGrowthTrend = trendingPercentage > 30 ? 'rising' : trendingPercentage < 10 ? 'declining' : 'stable';

    return {
      totalMedicines,
      otcPercentage,
      rxPercentage,
      trendingCount,
      topCategories,
      topManufacturers,
      marketGrowthTrend,
    };
  }, [allMedicines]);
};

/**
 * Hook to compare all segments at once
 */
export const useSegmentComparison = (allMedicines: Medicine[]) => {
  // Call hooks directly (not inside useMemo) to comply with Rules of Hooks
  const otcInsight = useSegmentInsight('OTC', allMedicines);
  const rxInsight = useSegmentInsight('Rx', allMedicines);

  // Memoize the comparison computation only
  return useMemo(() => {
    return {
      otc: otcInsight,
      rx: rxInsight,
      comparison: {
        otcToRxRatio: otcInsight && rxInsight ? (otcInsight.totalCount / rxInsight.totalCount).toFixed(2) : '0.00',
        moreAccessible: otcInsight && rxInsight && otcInsight.totalCount > rxInsight.totalCount ? 'OTC' : 'Rx',
      },
    };
  }, [otcInsight, rxInsight]);
};

/**
 * Hook to get top trending manufacturers specifically
 */
export const useTrendingManufacturers = (allMedicines: Medicine[]): ManufacturerInsight[] => {
  return useMemo(() => {
    const manufacturerMap = new Map<string, Medicine[]>();

    allMedicines.forEach((m) => {
      const mfg = m.manufacturer || 'Unknown';
      if (!manufacturerMap.has(mfg)) {
        manufacturerMap.set(mfg, []);
      }
      manufacturerMap.get(mfg)!.push(m);
    });

    return Array.from(manufacturerMap.entries())
      .map(([manufacturer, medicines]) => {
        const categories = Array.from(
          new Set(medicines.map((m) => m.category).filter((cat): cat is string => !!cat))
        );
        const segments = Array.from(
          new Set(medicines.map((m) => m.segment || 'OTC').filter((s): s is 'OTC' | 'Rx' => !!s))
        ) as ('OTC' | 'Rx')[];

        const trendingCount = medicines.filter((m) => m.isTrending).length;
        const trendingPercentage = Math.round((trendingCount / medicines.length) * 100);

        const avgRiskScore =
          medicines.reduce((sum, m) => sum + (m.riskPatterns || []).length, 0) / medicines.length;
        const averageRiskLevel: 'low' | 'moderate' | 'high' =
          avgRiskScore > 4 ? 'high' : avgRiskScore > 2 ? 'moderate' : 'low';

        return {
          manufacturer,
          medicineCount: medicines.length,
          categories,
          segments,
          trendingPercentage,
          averageRiskLevel,
        };
      })
      .sort((a, b) => b.trendingPercentage - a.trendingPercentage);
  }, [allMedicines]);
};
