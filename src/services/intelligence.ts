// Gemini 3 Pro - Clinical Intelligence Engine
// Handles: Interactions, Contraindications, Lifestyle Rules, Safety Checks

export interface Medicine {
  id: string;
  name: string;
  genericName?: string;
  ingredients?: string[];
}

export interface PatientProfile {
  age?: number;
  conditions?: string[]; // e.g., "Diabetes", "Hypertension"
  allergies?: string[];
  pregnant?: boolean;
}

export interface RiskAnalysis {
  riskLevel: 'LOW' | 'MODERATE' | 'HIGH' | 'CRITICAL';
  interactions: Array<{
    severity: 'mild' | 'moderate' | 'severe';
    description: string;
    management: string;
  }>;
  contraindications: string[];
  lifestyleAdvice: string[];
}

export class ClinicalIntelligenceEngine {
  
  /**
   * Checks for drug-drug and drug-condition interactions
   */
  public analyzeSafety(medicines: Medicine[], patient: PatientProfile): RiskAnalysis {
    const risks: RiskAnalysis = {
      riskLevel: 'LOW',
      interactions: [],
      contraindications: [],
      lifestyleAdvice: []
    };

    // 1. Check Drug-Drug Interactions
    for (let i = 0; i < medicines.length; i++) {
        for (let j = i + 1; j < medicines.length; j++) {
        const primaryMedicine = medicines[i];
        const secondaryMedicine = medicines[j];
        if (!primaryMedicine || !secondaryMedicine) {
          continue;
        }

        const interaction = this.checkInteraction(primaryMedicine, secondaryMedicine);
            if (interaction) {
                risks.interactions.push(interaction);
                if (interaction.severity === 'severe') risks.riskLevel = 'CRITICAL';
                else if (interaction.severity === 'moderate' && risks.riskLevel !== 'CRITICAL') risks.riskLevel = 'HIGH';
            }
        }
    }

    // 2. Check Contraindications (e.g. Pregnancy, Kidney)
    medicines.forEach(med => {
        if (patient.pregnant && this.isTeratogenic(med)) {
            risks.contraindications.push(`${med.name} is unsafe during pregnancy.`);
            risks.riskLevel = 'CRITICAL';
        }
    });

    // 3. Generate Lifestyle Advice
    medicines.forEach(med => {
        const advice = this.getLifestyleRules(med);
        if (advice) risks.lifestyleAdvice.push(advice);
    });

    return risks;
  }

  private checkInteraction(
    med1: Medicine,
    med2: Medicine,
  ): RiskAnalysis['interactions'][number] | null {
    // Database lookup logic would go here
    // Hardcoded demo logic for common Indian combos
    
    // Aspirin + Warfarin
    if (this.match(med1, 'Aspirin') && this.match(med2, 'Warfarin')) {
        return { severity: 'severe', description: 'Increased bleeding risk', management: 'Monitor INR closely' };
    }
    
    // Paracetamol + Alcohol (Lifestyle, but sometimes coded as interaction)
    
    return null;
  }

  private isTeratogenic(med: Medicine): boolean {
    const unsafeList = ['Isotretinoin', 'Warfarin', 'Valproate', 'Methotrexate'];
    return unsafeList.some(unsafe => this.match(med, unsafe));
  }

  private getLifestyleRules(med: Medicine): string | null {
    if (this.match(med, 'Metronidazole')) return "Avoid alcohol strictly (Disulfiram-like reaction).";
    if (this.match(med, 'Bisphosphonates')) return "Take with prolonged fasting and stay upright.";
    if (this.match(med, 'Iron')) return "Avoid tea/coffee/milk for 2 hours (decreases absorption).";
    return null;
  }

  private match(med: Medicine, keyword: string): boolean {
    return med.name.toLowerCase().includes(keyword.toLowerCase()) || 
           (med.genericName?.toLowerCase().includes(keyword.toLowerCase()) ?? false);
  }
}

export const clinicalEngine = new ClinicalIntelligenceEngine();