/**
 * AI Risk & Monitoring Engine Database Model
 * Safety flags, contraindications, and patient-specific risks
 */

export interface SafetyCategory {
  low: boolean;
  moderate: boolean;
  high: boolean;
}

export interface AgeGroupSafety {
  pediatric: 'safe' | 'caution' | 'contraindicated';
  geriatric: 'safe' | 'caution' | 'contraindicated';
  adolescent: 'safe' | 'caution' | 'contraindicated';
}

export interface PregnancyData {
  category: 'A' | 'B' | 'C' | 'D' | 'X'; // FDA classification
  riskLevel: 'safe' | 'probably_safe' | 'possibly_safe' | 'probably_unsafe' | 'definitely_unsafe';
  trimesterSpecific: {
    first: string;
    second: string;
    third: string;
  };
}

export interface LactationData {
  safe: boolean;
  concentrationInMilk: 'minimal' | 'low' | 'moderate' | 'high';
  riskLevel: 'safe' | 'probably_safe' | 'probably_unsafe' | 'unsafe';
}

export interface AIRiskProfile {
  id: string;
  medicineID: string;
  medicineName: string;
  riskLevel: 'low' | 'medium' | 'high' | 'critical';
  requiresMonitoring: boolean;
  monitoringParameters?: string[];
  monitoringFrequency?: string; // 'weekly', 'monthly', 'quarterly'
  
  // Age-specific safety
  ageGroupSafety: AgeGroupSafety;
  
  // Pregnancy & Lactation
  pregnancy: PregnancyData;
  lactation: LactationData;
  
  // Special populations
  renalImpairment: 'safe' | 'caution' | 'avoid' | 'contraindicated';
  hepaticImpairment: 'safe' | 'caution' | 'avoid' | 'contraindicated';
  cardiacConditions: string[];
  
  // Lifestyle interactions
  alcoholInteraction: 'safe' | 'caution' | 'avoid' | 'contraindicated';
  foodInteraction: Array<{
    food: string;
    type: 'increase_effect' | 'decrease_effect' | 'gastrointestinal_upset';
    severity: 'low' | 'moderate' | 'high';
    advice: string;
  }>;
  
  // Additional flags
  suicideRisk: boolean;
  dependencePotential: boolean;
  toleranceDevelopment: boolean;
  
  // Monitoring alerts
  bloodTestRequired: boolean;
  bloodTestType?: string[];
  liverFunctionTest: boolean;
  renalFunctionTest: boolean;
  
  created: string;
  lastUpdated: string;
}
