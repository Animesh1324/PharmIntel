/**
 * NLM DailyMed API Service
 * Integration with National Library of Medicine's DailyMed API for drug label information
 */

import { logger } from '../utils/logger';
const BASE_URL = 'https://dailymed.nlm.nih.gov/dailymed';

export interface DailyMedDrugInfo {
  setId: string;
  drugName: string;
  title: string;
  ndcCodes: string[];
  activeIngredients: string[];
  inactive_ingredients?: string[];
  indications_and_usage?: string;
  dosage_and_administration?: string;
  boxed_warning?: string;
  warnings?: string;
  contraindications?: string;
  precautions?: string;
  drug_interactions?: string;
  adverse_reactions?: string;
  packaging: {
    code: string;
    description: string;
  }[];
  images?: {
    url: string;
    description?: string;
  }[];
  lastUpdated?: string;
}

interface DailyMedSearchResult {
  setId: string;
  title: string;
  lastUpdated: string;
  approval: string;
}

interface RateLimitConfig {
  delayBetweenRequests: number;
}

interface DailyMedSearchResponse {
  results?: Array<{
    spl_set_id: string;
    title: string;
    effective_time: string;
    approval_type: string;
  }>;
}

interface DailyMedAboutRecord {
  brand_name?: string;
  generic_name?: string;
  title?: string;
  ndc_codes?: string[];
  active_ingredients?: Array<{ name: string }>;
  inactive_ingredients?: Array<{ name: string }>;
  packaging?: Array<{
    marketing_category_code: string;
    package_description: string;
  }>;
  images?: Array<{
    url: string;
    description?: string;
  }>;
  label_text?: string;
  effective_time?: string;
}

interface DailyMedAboutResponse {
  data?: DailyMedAboutRecord[];
}

class DailyMedService {
  private rateLimitConfig: RateLimitConfig = {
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
    url.searchParams.append('format', 'json');

    Object.entries(params).forEach(([key, value]) => {
      url.searchParams.append(key, String(value));
    });

    try {
      const response = await fetch(url.toString());

      if (!response.ok) {
        throw new Error(`DailyMed API error: ${response.status} ${response.statusText}`);
      }

      const data = await response.json();
      return data;
    } catch (error) {
      logger.error(`DailyMed API request failed for ${endpoint}:`, { error });
      throw error;
    }
  }

  /**
   * Search for a drug
   */
  async searchDrug(drugName: string): Promise<DailyMedSearchResult[]> {
    try {
      const response = await this.makeRequest<DailyMedSearchResponse>('/search.json', {
        query: drugName,
      });

      if (!response.results) {
        return [];
      }

      return response.results.map((result) => ({
        setId: result.spl_set_id,
        title: result.title,
        lastUpdated: result.effective_time,
        approval: result.approval_type,
      }));
    } catch (error) {
      logger.error('Error searching drug:', { error });
      return [];
    }
  }

  /**
   * Parse XML label content (helper)
   */
  private parseXMLContent(xml: string, tagName: string): string | undefined {
    const regex = new RegExp(`<${tagName}[^>]*>([\\s\\S]*?)</${tagName}>`, 'i');
    const match = xml.match(regex);
    return match ? match[1]?.replace(/<[^>]*>/g, '').trim() : undefined;
  }

  /**
   * Get full drug label data
   */
  async getDrugLabel(setId: string): Promise<DailyMedDrugInfo | null> {
    try {
      const response = await this.makeRequest<DailyMedAboutResponse>(`/about.json`, {
        setid: setId,
      });

      if (!response || !response.data) {
        return null;
      }

      const data = response.data?.[0];
      if (!data) {
        return null;
      }

      // Process packaging information
      const packaging = data.packaging?.map((p) => ({
        code: p.marketing_category_code,
        description: p.package_description,
      })) || [];

      // Process active ingredients
      const activeIngredients = data.active_ingredients?.map((ing) => ing.name) || [];
      const inactiveIngredients = data.inactive_ingredients?.map((ing) => ing.name) || [];

      // Extract text sections from the label
      const labelText = data.label_text || '';

      return {
        setId,
        drugName: data.brand_name || data.generic_name || 'Unknown',
        title: data.title || '',
        ndcCodes: data.ndc_codes || [],
        activeIngredients,
        inactive_ingredients: inactiveIngredients,
        indications_and_usage: this.parseXMLContent(labelText, 'indications_and_usage'),
        dosage_and_administration: this.parseXMLContent(labelText, 'dosage_and_administration'),
        boxed_warning: this.parseXMLContent(labelText, 'boxed_warning'),
        warnings: this.parseXMLContent(labelText, 'warnings'),
        contraindications: this.parseXMLContent(labelText, 'contraindications'),
        precautions: this.parseXMLContent(labelText, 'precautions'),
        drug_interactions: this.parseXMLContent(labelText, 'drug_interactions'),
        adverse_reactions: this.parseXMLContent(labelText, 'adverse_reactions'),
        packaging,
        lastUpdated: data.effective_time,
      };
    } catch (error) {
      logger.error('Error getting drug label:', { error });
      return null;
    }
  }

  /**
   * Get NDC codes for a drug
   */
  async getNDCCodes(setId: string): Promise<string[]> {
    try {
      const response = await this.makeRequest<DailyMedAboutResponse>(`/about.json`, {
        setid: setId,
      });

      if (!response?.data?.[0]?.ndc_codes) {
        return [];
      }

      return response.data[0].ndc_codes;
    } catch (error) {
      logger.error('Error getting NDC codes:', { error });
      return [];
    }
  }

  /**
   * Get packaging information
   */
  async getPackaging(setId: string): Promise<Array<{ code: string; description: string }>> {
    try {
      const response = await this.makeRequest<DailyMedAboutResponse>(`/about.json`, {
        setid: setId,
      });

      if (!response?.data?.[0]?.packaging) {
        return [];
      }

      return response.data[0].packaging.map((p) => ({
        code: p.marketing_category_code,
        description: p.package_description,
      }));
    } catch (error) {
      logger.error('Error getting packaging info:', { error });
      return [];
    }
  }

  /**
   * Get drug images
   */
  async getDrugImages(setId: string): Promise<Array<{ url: string; description?: string }>> {
    try {
      const response = await this.makeRequest<DailyMedAboutResponse>(`/about.json`, {
        setid: setId,
      });

      if (!response?.data?.[0]?.images) {
        return [];
      }

      return response.data[0].images.map((img) => ({
        url: img.url,
        description: img.description,
      }));
    } catch (error) {
      logger.error('Error getting drug images:', { error });
      return [];
    }
  }

  /**
   * Helper method to get complete drug information by drug name
   */
  async getCompleteDrugInfo(drugName: string): Promise<DailyMedDrugInfo | null> {
    try {
      // Search for the drug first
      const searchResults = await this.searchDrug(drugName);

      if (searchResults.length === 0) {
        return null;
      }

      // Get the full label for the first result
      const firstResult = searchResults[0];
      if (firstResult === undefined) {
        return null;
      }
      return await this.getDrugLabel(firstResult.setId);
    } catch (error) {
      logger.error('Error getting complete drug info:', { error });
      return null;
    }
  }
}

// Export singleton instance
export const dailyMedService = new DailyMedService();

// Export types and class
export { DailyMedService };
export type { DailyMedSearchResult };
