/**
 * Drug Interactions Engine Database Model
 * Stores known drug-drug interactions with clinical significance
 */

export interface DrugInteraction {
  id: string;
  drugA: string; // Medicine/drug name A
  drugB: string; // Medicine/drug name B
  severity: 'low' | 'moderate' | 'high' | 'contraindicated';
  interactionType: string; // 'pharmacokinetic', 'pharmacodynamic', 'absorption', etc.
  description: string;
  clinicalNotes: string;
  mechanism: string; // How the interaction works
  management: string; // How to manage/prevent
  references: string[]; // Medical literature references
  created: string;
  lastUpdated: string;
  isActive: boolean;
  // Extended properties
  probability?: 'documented' | 'theoretical';
  reversibility?: 'reversible' | 'irreversible';
  details?: {
    onsetInDays?: { min: number; max: number };
    durationInDays?: { min: number; max: number };
    separationTime?: number;
    affectedSystems?: string[];
    mechanism?: string;
    pharmacokinetic?: string[];
    enzymeSubstrates?: string[];
    enzymeInhibitors?: string[];
    enzymeInducers?: string[];
    labMonitoring?: {
      tests?: string[];
      frequency?: string;
    };
  };
  medicine1ID?: string;
  medicine2ID?: string;
}

export interface DrugFoodInteraction {
  id: string;
  drugName: string;
  foodItem: string;
  severity: 'low' | 'moderate' | 'high';
  description: string;
  advice: string;
  created: string;
}

export interface DrugAlcoholInteraction {
  id: string;
  drugName: string;
  severity: 'low' | 'moderate' | 'high' | 'contraindicated';
  description: string;
  effects: string[];
  advice: string;
  created: string;
}
