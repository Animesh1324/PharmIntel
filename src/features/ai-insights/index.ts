/**
 * AI-Augmented Insights Features
 * Provides medicine insights without being AI-dependent:
 * 
 * PHASE 1: AI-Augmented Intelligence
 * - Why medicines are used (summary-based)
 * - Similar medicine recommendations  
 * - Risk pattern highlights
 *
 * PHASE 2: Market Intelligence
 * - Segment analysis (OTC vs Rx)
 * - Manufacturer comparisons
 * - Trending drug classes
 *
 * PHASE 3: Professional UX Features
 * - Saved favorites with notes
 * - Search history tracking
 * - Saved comparisons
 * - Local storage persistence
 */

// Phase 1 - AI Insights
export { useAIInsights, useRelatedMedicines, useSimilarMedicinesByCategory, useRiskAnalysis } from './useAIInsights';
export type { MedicineInsight } from './useAIInsights';

export { MedicineInsights } from './MedicineInsights';
export { SimilarMedicinesList } from './SimilarMedicinesList';
export { RiskHighlights } from './RiskHighlights';

// Phase 2 - Market Intelligence
export {
  useSegmentInsight,
  useManufacturerInsight,
  useTrendingClasses,
  useMarketOverview,
  useSegmentComparison,
  useTrendingManufacturers,
} from './useMarketIntelligence';
export type {
  SegmentInsight,
  ManufacturerInsight,
  TrendingClass,
  MarketOverview,
} from './useMarketIntelligence';

export { SegmentInsights } from './SegmentInsights';
export { ManufacturerComparison } from './ManufacturerComparison';
export { TrendingClasses } from './TrendingClasses';

// Phase 3 - Professional UX Features
export { FavoriteMedicines } from './FavoriteMedicines';
export { SearchHistory } from './SearchHistory';
export { SavedComparisons } from './SavedComparisons';

export { localStorageService } from './localStorageService';
export type {
  FavoriteMedicine,
  SearchHistoryEntry,
  SavedComparison,
  UserPreferences,
} from './localStorageService';

// Shared
export type { Medicine } from '../medicine-search/useMedicineSearch';
