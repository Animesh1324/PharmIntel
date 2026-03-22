import { clinicalEngine } from '../services/intelligence';
import type { Medicine, PatientProfile } from '../services/intelligence';

// Use this hook in components to get real-time clinical analysis
export const useClinicalInsights = (medicines: Medicine[], patientProfile: PatientProfile) => {
  try {
    const analysis = clinicalEngine.analyzeSafety(medicines, patientProfile);
    return {
      risks: analysis.riskLevel,
      interactions: analysis.interactions,
      contraindications: analysis.contraindications,
      lifestyle: analysis.lifestyleAdvice,
      isLoading: false
    };
  } catch (e) {
    console.error("Clinical Engine Error", e);
    return { 
      risks: 'UNKNOWN', 
      interactions: [], 
      contraindications: [], 
      lifestyle: [],
      isLoading: false 
    };
  }
};
