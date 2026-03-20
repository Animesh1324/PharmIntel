/**
 * Pharma Standards Database Model
 * Indian Pharmacopoeia (IP), USP, British Pharmacopoeia (BP), European Pharmacopoeia (EP)
 */

export interface StandardSpecification {
  standardsBody: 'IP' | 'USP' | 'BP' | 'EP';
  medicineName: string;
  identification: string;
  assayMethod: string;
  assayRange: {
    min: number;
    max: number;
  };
  unit: string; // %
  impurities: Array<{
    impurity: string;
    limit: number;
    method: string;
  }>;
  loss_on_drying: {
    max: number;
    method: string;
  };
  sulfated_ash: {
    max: number;
    method: string;
  };
  residue_on_ignition: {
    max: number;
    method: string;
  };
  heavy_metals: {
    max: number;
    method: string;
  };
  storage_conditions: string;
}

export interface IndianPharmacopeia {
  id: string;
  medicineName: string;
  genericName: string;
  monographNumber: string;
  standards: StandardSpecification;
  created: string;
  lastUpdated: string;
}

export interface USPStandard {
  id: string;
  medicineName: string;
  monographNumber: string;
  standards: StandardSpecification;
  created: string;
  lastUpdated: string;
}

export interface BPStandard {
  id: string;
  medicineName: string;
  monographNumber: string;
  standards: StandardSpecification;
  created: string;
  lastUpdated: string;
}

export interface EPStandard {
  id: string;
  medicineName: string;
  monographNumber: string;
  standards: StandardSpecification;
  created: string;
  lastUpdated: string;
}
