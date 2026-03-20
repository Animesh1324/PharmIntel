/**
 * Unified External API Service
 * Combines FDA, RxNorm, and DailyMed APIs for comprehensive drug information
 */

import { fdaService } from './fdaService';
import type { FDARecall, FDAAdverseEvent, FDADrugLabel } from './fdaService';
import { rxNormService } from './rxNormService';
import type { RxNormConcept, RxNormDrugInfo, RxNormDrugInteraction } from './rxNormService';
import { dailyMedService } from './dailyMedService';
import type { DailyMedDrugInfo } from './dailyMedService';
import { logger } from '../utils/logger';

export interface ComprehensiveDrugInfo {
  drugName: string;
  rxcui?: string;
  recalls: FDARecall[];
  adverseEvents: FDAAdverseEvent[];
  dailyMedInfo: DailyMedDrugInfo | null;
  ndcCodes: string[];
  fdaData?: {
    label: FDADrugLabel | null;
    recalls: FDARecall[];
    adverseEvents: FDAAdverseEvent[];
    seriousEvents: FDAAdverseEvent[];
    warnings: { warnings: string | null; precautions: string | null };
  };
  rxNormData?: {
    concepts: RxNormConcept[];
    interactions: RxNormDrugInteraction[];
    properties: RxNormDrugInfo | null;
  };
  dailyMedData?: DailyMedDrugInfo | null;
  interactions: RxNormDrugInteraction[];
  recallStatus: 'clear' | 'warning' | 'critical';
  adverseEventCount: number;
  seriousEventCount: number;
  fetchedAt: string;
  errors: string[];
}

interface DrugInteractionCheck {
  drug1: string;
  drug2: string;
  hasInteraction: boolean;
  severity?: string;
  description?: string;
  recommendation?: string;
  sources: string[];
}

interface RecallAlert {
  drugName: string;
  recalls: FDARecall[];
  alertLevel: 'critical' | 'warning' | 'info' | 'clear';
}

interface RateLimitConfig {
  delayBetweenServiceCalls: number; // milliseconds
}

class ExternalAPIService {
  private rateLimitConfig: RateLimitConfig = {
    delayBetweenServiceCalls: 100, // milliseconds between calls to different services
  };
  private lastServiceCallTime: number = 0;

  /**
   * Enforce delays between service calls to different APIs
   */
  private async enforceServiceDelay(): Promise<void> {
    const now = Date.now();
    const timeSinceLastCall = now - this.lastServiceCallTime;

    if (timeSinceLastCall < this.rateLimitConfig.delayBetweenServiceCalls) {
      await new Promise((resolve) =>
        setTimeout(resolve, this.rateLimitConfig.delayBetweenServiceCalls - timeSinceLastCall)
      );
    }

    this.lastServiceCallTime = Date.now();
  }

  /**
   * Get comprehensive drug information from all APIs
   */
  async getComprehensiveDrugInfo(drugName: string): Promise<ComprehensiveDrugInfo> {
    const errors: string[] = [];
    
    const result: ComprehensiveDrugInfo = {
      drugName,
      rxcui: undefined,
      recalls: [],
      adverseEvents: [],
      dailyMedInfo: null,
      ndcCodes: [],
      interactions: [],
      recallStatus: 'clear',
      adverseEventCount: 0,
      seriousEventCount: 0,
      fetchedAt: new Date().toISOString(),
      errors: [],
    };

    try {
      // FDA Data
      await this.enforceServiceDelay();
      const [label, recalls, adverseEvents, seriousEvents, warnings] = await Promise.all([
        fdaService.getDrugLabel(drugName).catch(e => { errors.push('FDA Label: ' + e.message); return null; }),
        fdaService.searchRecalls(drugName, 10).catch(e => { errors.push('FDA Recalls: ' + e.message); return []; }),
        fdaService.searchAdverseEvents(drugName, 10).catch(e => { errors.push('FDA Adverse Events: ' + e.message); return []; }),
        fdaService.getSeriousAdverseEvents(drugName, 10).catch(e => { errors.push('FDA Serious Events: ' + e.message); return []; }),
        fdaService.getWarnings(drugName).catch(e => { errors.push('FDA Warnings: ' + e.message); return { warnings: null, precautions: null }; }),
      ]);

      result.fdaData = {
        label,
        recalls,
        adverseEvents,
        seriousEvents,
        warnings,
      };
      
      result.recalls = recalls;
      result.adverseEvents = adverseEvents;

      // Update recall status based on results
      if (recalls.length > 0) {
        const hasClassI = recalls.some((r) => r.recallClass === 'Class I');
        result.recallStatus = hasClassI ? 'critical' : 'warning';
      }

      result.adverseEventCount = adverseEvents.length;
      result.seriousEventCount = seriousEvents.length;
    } catch (error) {
      errors.push('FDA data: ' + (error as Error).message);
    }

    try {
      // RxNorm Data
      await this.enforceServiceDelay();
      const concepts = await rxNormService.searchDrug(drugName);

      if (concepts.length > 0) {
        const rxcui = concepts[0]?.rxcui;
        result.rxcui = rxcui;

        if (rxcui === undefined) {
          result.errors = errors;
          return result;
        }

        const [interactions, properties] = await Promise.all([
          rxNormService.getDrugInteractions(rxcui).catch(e => { errors.push('RxNorm Interactions: ' + e.message); return []; }),
          rxNormService.getDrugProperties(rxcui).catch(e => { errors.push('RxNorm Properties: ' + e.message); return null; }),
        ]);

        result.rxNormData = {
          concepts,
          interactions,
          properties,
        };

        // Map interactions to comprehensive format
        result.interactions.push(...interactions);
      }
    } catch (error) {
      errors.push('RxNorm data: ' + (error as Error).message);
    }

    try {
      // DailyMed Data
      await this.enforceServiceDelay();
      const dailyMedData = await dailyMedService.getCompleteDrugInfo(drugName);
      result.dailyMedData = dailyMedData;
      result.dailyMedInfo = dailyMedData;
      
      // Extract NDC codes
      if (dailyMedData && dailyMedData.ndcCodes) {
        result.ndcCodes = dailyMedData.ndcCodes;
      }
    } catch (error) {
      errors.push('DailyMed data: ' + (error as Error).message);
    }

    result.errors = errors;
    return result;
  }

  /**
   * Check recalls for multiple drugs
   */
  async checkRecallsForDrugs(drugNames: string[]): Promise<RecallAlert[]> {
    const alerts: RecallAlert[] = [];

    for (const drugName of drugNames) {
      try {
        await this.enforceServiceDelay();
        const recalls = await fdaService.searchRecalls(drugName, 5);

        let alertLevel: 'critical' | 'warning' | 'info' | 'clear' = 'clear';

        if (recalls.length > 0) {
          const hasClassI = recalls.some((r) => r.recallClass === 'Class I');
          alertLevel = hasClassI ? 'critical' : recalls.length > 3 ? 'warning' : 'info';
        }

        alerts.push({
          drugName,
          recalls,
          alertLevel,
        });
      } catch (error) {
        logger.error(`Error checking recalls for ${drugName}:`, { error });
        alerts.push({
          drugName,
          recalls: [],
          alertLevel: 'info',
        });
      }
    }

    return alerts;
  }

  /**
   * Check drug interaction between two drugs
   */
  async checkDrugInteraction(drug1: string, drug2: string): Promise<DrugInteractionCheck> {
    const result: DrugInteractionCheck = {
      drug1,
      drug2,
      hasInteraction: false,
      sources: [],
    };

    try {
      // Check via RxNorm
      await this.enforceServiceDelay();
      const interaction = await rxNormService.checkInteractionsByName(drug1, drug2);

      if (interaction) {
        result.hasInteraction = true;
        result.severity = interaction.severity;
        result.description = interaction.description;
        result.recommendation = interaction.recommendation;
        result.sources.push('RxNorm');
      }
    } catch (error) {
      logger.error('Error checking interaction via RxNorm:', { error });
    }

    return result;
  }

  /**
   * Enrich prescription data with comprehensive drug information
   */
  async enrichPrescriptionData(drugNames: string[]): Promise<Map<string, ComprehensiveDrugInfo>> {
    const enriched = new Map<string, ComprehensiveDrugInfo>();

    for (const drugName of drugNames) {
      try {
        const info = await this.getComprehensiveDrugInfo(drugName);
        enriched.set(drugName, info);
      } catch (error) {
        logger.error(`Error enriching data for ${drugName}:`, { error });
        enriched.set(drugName, {
          drugName,
          rxcui: undefined,
          recalls: [],
          adverseEvents: [],
          dailyMedInfo: null,
          ndcCodes: [],
          interactions: [],
          recallStatus: 'clear',
          adverseEventCount: 0,
          seriousEventCount: 0,
          fetchedAt: new Date().toISOString(),
          errors: [],
        });
      }
    }

    return enriched;
  }

  /**
   * Get real-time recall alerts for active drugs
   */
  async getRecallAlerts(activeDrugs: string[]): Promise<RecallAlert[]> {
    const alerts = await this.checkRecallsForDrugs(activeDrugs);

    // Filter to only alerts with issues
    return alerts.filter((alert) => alert.alertLevel !== 'clear');
  }

  /**
   * Check interaction between multiple drug pairs
   */
  async checkMultipleDrugInteractions(
    drugPairs: Array<[string, string]>
  ): Promise<DrugInteractionCheck[]> {
    const results: DrugInteractionCheck[] = [];

    for (const [drug1, drug2] of drugPairs) {
      try {
        const check = await this.checkDrugInteraction(drug1, drug2);
        results.push(check);
      } catch (error) {
        logger.error(`Error checking interaction between ${drug1} and ${drug2}:`, { error });
        results.push({
          drug1,
          drug2,
          hasInteraction: false,
          sources: [],
        });
      }
    }

    return results;
  }

  /**
   * Validate a medication regimen
   */
  async validateMedicationRegimen(drugNames: string[]): Promise<{
    isValid: boolean;
    issues: string[];
    warnings: string[];
    recallAlerts: RecallAlert[];
    interactionAlerts: DrugInteractionCheck[];
  }> {
    const result = {
      isValid: true,
      issues: [] as string[],
      warnings: [] as string[],
      recallAlerts: [] as RecallAlert[],
      interactionAlerts: [] as DrugInteractionCheck[],
    };

    try {
      // Check for recalls
      const recalls = await this.checkRecallsForDrugs(drugNames);
      result.recallAlerts = recalls.filter((a) => a.alertLevel === 'critical');

      if (result.recallAlerts.length > 0) {
        result.isValid = false;
        result.issues.push('Critical recalls found for one or more drugs');
      }

      // Check for interactions between all drug pairs
      const pairs: Array<[string, string]> = [];
      for (let i = 0; i < drugNames.length; i++) {
        const drug1 = drugNames[i];
        if (drug1 === undefined) continue;
        for (let j = i + 1; j < drugNames.length; j++) {
          const drug2 = drugNames[j];
          if (drug2 === undefined) continue;
          pairs.push([drug1, drug2]);
        }
      }

      const interactions = await this.checkMultipleDrugInteractions(pairs);
      result.interactionAlerts = interactions.filter((i) => i.hasInteraction);

      if (
        result.interactionAlerts.some(
          (i) => i.severity === 'severe' || i.severity === 'critical'
        )
      ) {
        result.isValid = false;
        result.issues.push('Critical drug interactions detected');
      }

      if (result.interactionAlerts.length > 0) {
        result.warnings.push(`${result.interactionAlerts.length} drug interaction(s) detected`);
      }
    } catch (error) {
      logger.error('Error validating medication regimen:', { error });
      result.isValid = false;
      result.issues.push('Error validating medication regimen');
    }

    return result;
  }
}

// Export singleton instance
export const externalAPIService = new ExternalAPIService();

// Export types and class
export { ExternalAPIService };
export type {
  DrugInteractionCheck,
  RecallAlert,
};
