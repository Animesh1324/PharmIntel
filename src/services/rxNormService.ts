/**
 * NLM RxNorm API Service
 * Integration with National Library of Medicine's RxNorm API for drug normalization and interactions
 */

import { logger } from '../utils/logger';

const BASE_URL = 'https://rxnav.nlm.nih.gov/REST';

interface RxNormConcept {
  rxcui: string;
  name: string;
  tty: string; // Term Type (BN=Brand Name, SBD=Semantic Brand Drug, etc.)
  conceptStatus?: string;
  suppressible?: boolean;
}

interface RxNormDrugInteraction {
  drug1: {
    rxcui: string;
    name: string;
  };
  drug2: {
    rxcui: string;
    name: string;
  };
  severity?: string;
  description?: string;
  recommendation?: string;
}

interface RxNormDrugInfo {
  rxcui: string;
  name: string;
  concepts: RxNormConcept[];
  ndcCodes?: string[];
  relatedDrugs?: RxNormConcept[];
}

interface RateLimitConfig {
  requestsPerSecond: number;
  delayBetweenRequests: number;
}

interface RxCuiResponse {
  idGroup?: {
    rxuidList?: string[];
  };
}

interface RxPropertiesResponse {
  properties?: {
    rxcui: string;
    name: string;
    tty: string;
    conceptStatus?: string;
    suppressible?: string;
  };
}

interface RxRelatedGroupResponse {
  relatedGroup?: Array<{
    conceptGroup?: Array<{
      conceptProperties?: Array<{
        rxcui: string;
        name: string;
        tty: string;
        conceptStatus?: string;
        suppressible?: string;
      }>;
    }>;
  }>;
}

interface RxInteractionsResponse {
  interactionTypeGroup?: Array<{
    interactionPair?: Array<{
      interactionConcept?: Array<{
        rxcui: string;
        name: string;
      }>;
      severity?: string;
      description?: string;
      recommendation?: string;
    }>;
  }>;
}

interface RxNdcStatusResponse {
  ndcConcept?: Array<{ ndc: string }>;
}

interface RxSpellSuggestionResponse {
  suggestionGroup?: {
    suggestions?: string[];
  };
}

class RxNormService {
  private rateLimitConfig: RateLimitConfig = {
    requestsPerSecond: 10,
    delayBetweenRequests: 100, // milliseconds
  };
  private lastRequestTime: number = 0;

  /**
   * Enforce rate limiting between requests
   */
  private async enforceRateLimit(): Promise<void> {
    const now = Date.now();
    const timeSinceLastRequest = now - this.lastRequestTime;

    if (timeSinceLastRequest < this.rateLimitConfig.delayBetweenRequests) {
      await new Promise((resolve) =>
        setTimeout(resolve, this.rateLimitConfig.delayBetweenRequests - timeSinceLastRequest)
      );
    }

    this.lastRequestTime = Date.now();
  }

  /**
   * Make API request with proper error handling
   */
  private async makeRequest<T>(endpoint: string, params: Record<string, string | number> = {}): Promise<T> {
    await this.enforceRateLimit();

    const url = new URL(`${BASE_URL}${endpoint}`);
    Object.entries(params).forEach(([key, value]) => {
      url.searchParams.append(key, String(value));
    });

    try {
      const response = await fetch(url.toString());

      if (!response.ok) {
        throw new Error(`RxNorm API error: ${response.status} ${response.statusText}`);
      }

      return (await response.json()) as T;
    } catch (error) {
      logger.error(`RxNorm API request failed for ${endpoint}:`, { error, url: url.toString(), params });
      throw error;
    }
  }

  /**
   * Search for a drug and get RxCUI
   */
  async searchDrug(drugName: string): Promise<RxNormConcept[]> {
    try {
      const response = await this.makeRequest<RxCuiResponse>('/rxcui.json', {
        name: drugName,
        search: '1',
      });

      if (!response.idGroup?.rxuidList || response.idGroup.rxuidList.length === 0) {
        return [];
      }

      const concepts: RxNormConcept[] = [];

      for (const rxcui of response.idGroup.rxuidList) {
        const conceptResponse = await this.makeRequest<RxPropertiesResponse>(`/rxcui/${rxcui}/properties.json`);

        if (conceptResponse.properties) {
          const prop = conceptResponse.properties;
          concepts.push({
            rxcui: prop.rxcui,
            name: prop.name,
            tty: prop.tty,
            conceptStatus: prop.conceptStatus,
            suppressible: prop.suppressible === 'yes',
          });
        }
      }

      return concepts;
    } catch (error) {
      logger.error('Error searching drug:', { error });
      return [];
    }
  }

  /**
   * Get drug interactions for a specific RxCUI
   */
  async getDrugInteractions(rxcui: string): Promise<RxNormDrugInteraction[]> {
    try {
      const response = await this.makeRequest<RxInteractionsResponse>(`/rxcui/${rxcui}/interaction.json`);

      if (!response.interactionTypeGroup) {
        return [];
      }

      const interactions: RxNormDrugInteraction[] = [];

      for (const group of response.interactionTypeGroup) {
        for (const pair of group.interactionPair || []) {
          const interaction1 = pair.interactionConcept?.[0];
          const interaction2 = pair.interactionConcept?.[1];

          if (interaction1 && interaction2) {
            interactions.push({
              drug1: {
                rxcui: interaction1.rxcui,
                name: interaction1.name,
              },
              drug2: {
                rxcui: interaction2.rxcui,
                name: interaction2.name,
              },
              severity: pair.severity,
              description: pair.description,
              recommendation: pair.recommendation,
            });
          }
        }
      }

      return interactions;
    } catch (error) {
      logger.error('Error getting drug interactions:', { error });
      return [];
    }
  }

  /**
   * Check interaction between two specific drugs by RxCUI
   */
  async getInteractionBetweenDrugs(rxcui1: string, rxcui2: string): Promise<RxNormDrugInteraction | null> {
    try {
      const interactions = await this.getDrugInteractions(rxcui1);
      const interaction = interactions.find(
        (i) => i.drug2.rxcui === rxcui2 || i.drug1.rxcui === rxcui2
      );
      return interaction || null;
    } catch (error) {
      logger.error('Error getting interaction between drugs:', { error });
      return null;
    }
  }

  /**
   * Get related drugs (generics, brands, etc.)
   */
  async getRelatedDrugs(rxcui: string): Promise<RxNormConcept[]> {
    try {
      const response = await this.makeRequest<RxRelatedGroupResponse>(`/rxcui/${rxcui}/related.json`);

      if (!response.relatedGroup) {
        return [];
      }

      const related: RxNormConcept[] = [];

      for (const group of response.relatedGroup) {
        for (const concept of group.conceptGroup || []) {
          for (const member of concept.conceptProperties || []) {
            related.push({
              rxcui: member.rxcui,
              name: member.name,
              tty: member.tty,
              conceptStatus: member.conceptStatus,
              suppressible: member.suppressible === 'yes',
            });
          }
        }
      }

      return related;
    } catch (error) {
      logger.error('Error getting related drugs:', { error });
      return [];
    }
  }

  /**
   * Get drug properties including NDC codes
   */
  async getDrugProperties(rxcui: string): Promise<RxNormDrugInfo | null> {
    try {
      const response = await this.makeRequest<RxPropertiesResponse>(`/rxcui/${rxcui}/properties.json`);

      if (!response.properties) {
        return null;
      }

      const prop = response.properties;

      // Get NDC codes separately
      let ndcCodes: string[] = [];
      try {
        const ndcResponse = await this.makeRequest<RxNdcStatusResponse>(`/rxcui/${rxcui}/ndcstatus.json`);
        ndcCodes = ndcResponse.ndcConcept?.map((c) => c.ndc) || [];
      } catch {
        // NDC data might not be available
      }

      return {
        rxcui: prop.rxcui,
        name: prop.name,
        concepts: [
          {
            rxcui: prop.rxcui,
            name: prop.name,
            tty: prop.tty,
            conceptStatus: prop.conceptStatus,
            suppressible: prop.suppressible === 'yes',
          },
        ],
        ndcCodes,
      };
    } catch (error) {
      logger.error('Error getting drug properties:', { error });
      return null;
    }
  }

  /**
   * Get spelling suggestions for typo correction
   */
  async getSpellingSuggestions(drugName: string): Promise<string[]> {
    try {
      const response = await this.makeRequest<RxSpellSuggestionResponse>('/spellingsuggestions.json', {
        name: drugName,
      });

      if (!response.suggestionGroup?.suggestions) {
        return [];
      }

      return response.suggestionGroup.suggestions;
    } catch (error) {
      logger.error('Error getting spelling suggestions:', { error });
      return [];
    }
  }

  /**
   * Helper method to get RxCUI from drug name
   */
  async getRxCUI(drugName: string): Promise<string | null> {
    try {
      const concepts = await this.searchDrug(drugName);
      if (concepts.length > 0 && concepts[0] !== undefined) {
        return concepts[0].rxcui;
      }
      return null;
    } catch (error) {
      logger.error('Error getting RxCUI:', { error });
      return null;
    }
  }

  /**
   * Check interaction between two drugs by name
   */
  async checkInteractionsByName(drug1: string, drug2: string): Promise<RxNormDrugInteraction | null> {
    try {
      const rxcui1 = await this.getRxCUI(drug1);
      const rxcui2 = await this.getRxCUI(drug2);

      if (!rxcui1 || !rxcui2) {
        return null;
      }

      return await this.getInteractionBetweenDrugs(rxcui1, rxcui2);
    } catch (error) {
      logger.error('Error checking interactions by name:', { error });
      return null;
    }
  }
}

// Export singleton instance
export const rxNormService = new RxNormService();

// Export types and class
export { RxNormService };
export type { RxNormConcept, RxNormDrugInteraction, RxNormDrugInfo };
