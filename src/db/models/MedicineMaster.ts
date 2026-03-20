/**
 * Medicine Master Database Model
 * Comprehensive medicine information with pricing, safety data, and scanning codes
 * Covers: IP, USP, BP, EP standards across India
 */

export interface Strength {
  value: number;
  unit: string; // mg, mcg, %
}

export interface PharmacoPeia {
  IP?: boolean;
  USP?: boolean;
  BP?: boolean;
  EP?: boolean;
  otherStandards?: string[];
}

export interface PricingInfo {
  oneMG?: {
    price: number;
    lastUpdated: string;
  };
  apollo?: {
    price: number;
    lastUpdated: string;
  };
  nppaCeiling?: {
    price: number;
    lastUpdated: string;
  };
  avgRetailPrice?: number;
}

export interface ScanningCodes {
  barcode?: string;
  qrCode?: string;
  packagingMarks?: string[];
  manufacturerCode?: string;
}

export interface MedicineMaster {
  id: string; // Unique identifier (UUID)
  genericName: string;
  brandNames: string[]; // Multiple brand names for same generic
  manufacturer: string;
  strengthOptions: Strength[];
  dosageForms: string[]; // tablet, capsule, syrup, injection, cream, etc.
  drugClass: string; // antibiotics, antihistamine, analgesic, etc.
  therapeuticUse: string;
  uses: string[]; // Multiple uses
  sideEffects: string[];
  contraindications: string[];
  interactions: string[]; // List of drug names that interact
  schedule: 'H' | 'H1' | 'X' | 'OTC'; // Schedule by ISC
  pharmacopeia: PharmacoPeia;
  pricing: PricingInfo;
  scanningCodes: ScanningCodes;
  created: string;
  lastUpdated: string;
  isActive: boolean;
}
