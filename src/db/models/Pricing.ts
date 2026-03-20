/**
 * Pricing Database Model
 * Real-time pricing from multiple sources: 1MG, Apollo, NPPA ceiling
 */

export interface PriceEntry {
  id: string;
  genericName: string;
  brandNames: string[];
  strength: string;
  dosageForm: string;
  manufacturer: string;
  pricing: {
    oneMG: {
      price: number;
      url?: string;
      lastChecked: string;
    };
    apollo: {
      price: number;
      url?: string;
      lastChecked: string;
    };
    government: {
      nppaCeilingPrice: number;
      mrp: number;
      lastUpdated: string;
    };
  };
  discountRange: {
    min: number;
    max: number;
  };
  packageSize: number;
  unit: string;
  priceHistory?: Array<{
    date: string;
    oneMGPrice?: number;
    apolloPrice?: number;
    govtPrice?: number;
  }>;
  created: string;
  lastUpdated: string;
}

export interface PriceComparison {
  medicine: string;
  strength: string;
  forms: Array<{
    form: string;
    oneMG?: number;
    apollo?: number;
    govtPrice?: number;
    savingsPercent?: number;
  }>;
  bestPrice: number;
  cheapestSource: 'oneMG' | 'apollo' | 'government';
}
