/**
 * FDA OpenFDA API Service
 * Integration with FDA's OpenFDA API for drug recalls, adverse events, and drug labels
 */

import { logger } from '../utils/logger';

const FDA_API_KEY = import.meta.env['VITE_FDA_API_KEY']?.toString().trim() || undefined;
const BASE_URL = (import.meta.env['VITE_FDA_API_URL']?.toString().trim() || 'https://api.fda.gov/drug').replace(/\/$/, '');

// Typed OpenFDA response envelope
interface FDAAPIResponse<T> {
  results?: T[];
  meta?: {
    results?: {
      skip?: number;
      limit?: number;
      total?: number;
    };
  };
}

// Minimal recall payload we use
interface FDARecallResult {
  event_id: string;
  recall_class?: string;
  reason_for_recall?: string;
  recall_initiation_date?: string;
  recalling_firm?: string;
  action_type?: string;
  code_info?: string;
  status?: string;
  openfda?: {
    generic_name?: string[];
  };
}

// Minimal FAERS adverse event payload we consume
interface FDAAdverseEventResult {
  safetyreportid: string;
  serious?: string;
  seriousnessdeaths?: number;
  seriousnesslifethreatening?: number;
  seriousnesshospitalization?: number;
  seriousnessdisability?: number;
  patient?: {
    drug?: Array<{
      generic_name?: string[];
    }>;
    reaction?: Array<{
      reactionmeddrapt?: string;
    }>;
    patientsex?: number;
    patientsexmfemaledate?: {
      ageinyears?: number;
    };
  };
  primarysource?: {
    qualification?: string;
  };
  receivedate?: string;
}

// Minimal label payload we rely on
interface FDALabelResult {
  set_id: string;
  generic_name?: string[];
  active_ingredient?: string[];
  indications_and_usage?: string[];
  warnings?: string[];
  precautions?: string[];
  dosage_and_administration?: string[];
  contraindications?: string[];
  drug_interactions?: string[];
  adverse_reactions?: string[];
  storage_and_handling?: string[];
  effective_time?: string;
}

interface FDARecall {
  eventId?: string;
  drugName: string;
  recallClass: string;
  recallReason: string;
  recallDate?: string;
  recallingFirm?: string;
  actionType?: string;
  codeInfo?: string;
  status: 'Active' | 'Completed' | 'Ongoing';
}

interface FDAAdverseEvent {
  eventId: string;
  drugName: string;
  reactions: string[];
  severity?: string;
  seriousness?: {
    isSevere: boolean;
    isSeriousDeath?: boolean;
    isSeriousLifeThreatening?: boolean;
    isSeriousHospitalization?: boolean;
    isSeriousDisability?: boolean;
  };
  patientAge?: number;
  gender?: string;
  outcomeCode?: string;
  reportingDate?: string;
}

interface FDADrugLabel {
  setId: string;
  drugName: string;
  activeIngredients: string[];
  indications?: string;
  warnings?: string;
  precautions?: string;
  dosage?: string;
  contraindications?: string;
  interactions?: string;
  adverseReactions?: string;
  storageConditions?: string;
  lastUpdated?: string;
}

interface RateLimitConfig {
  requestsPerSecond: number;
  requestsPerHour: number;
}

class FDAService {
  private apiKey?: string;
  private rateLimitConfig: RateLimitConfig = {
    requestsPerSecond: 1,
    requestsPerHour: 240,
  };
  private lastRequestTime: number = 0;
  private requestTimestamps: number[] = [];

  constructor(apiKey?: string) {
    this.apiKey = apiKey;
  }

  /**
   * Enforce rate limiting between requests
   */
  private async enforceRateLimit(): Promise<void> {
    const now = Date.now();

    // Remove timestamps older than 1 hour
    this.requestTimestamps = this.requestTimestamps.filter(
      (ts) => now - ts < 3600000
    );

    // Check hourly limit
    if (this.requestTimestamps.length >= this.rateLimitConfig.requestsPerHour) {
      const oldestRequest = this.requestTimestamps[0];
      if (oldestRequest !== undefined) {
        const waitTime = 3600000 - (now - oldestRequest);
        throw new Error(`Rate limit exceeded. Wait ${waitTime}ms before next request.`);
      }
    }

    // Enforce minimum time between requests
    const timeSinceLastRequest = now - this.lastRequestTime;
    const minTime = 1000 / this.rateLimitConfig.requestsPerSecond;

    if (timeSinceLastRequest < minTime) {
      await new Promise((resolve) =>
        setTimeout(resolve, minTime - timeSinceLastRequest)
      );
    }

    this.lastRequestTime = Date.now();
    this.requestTimestamps.push(this.lastRequestTime);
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

    if (this.apiKey) {
      url.searchParams.append('api_key', this.apiKey);
    }

    try {
      const response = await fetch(url.toString());

      if (!response.ok) {
        throw new Error(`FDA API error: ${response.status} ${response.statusText}`);
      }

      const data = await response.json();
      return data;
    } catch (error) {
      logger.error(`FDA API request failed for ${endpoint}:`, { error });
      throw error;
    }
  }

  /**
   * Search for drug recalls by drug name
   */
  async searchRecalls(drugName: string, limit: number = 10): Promise<FDARecall[]> {
    try {
      const response = await this.makeRequest<FDAAPIResponse<FDARecallResult>>('/recall.json', {
        search: `openfda.generic_name:"${drugName}"`,
        limit,
      });

      if (!response.results) {
        return [];
      }

      return response.results.map((result: FDARecallResult): FDARecall => ({
        eventId: result.event_id,
        drugName: result.openfda?.generic_name?.[0] || drugName,
        recallClass: result.recall_class || 'Unknown',
        recallReason: result.reason_for_recall || 'Not specified',
        recallDate: result.recall_initiation_date,
        recallingFirm: result.recalling_firm,
        actionType: result.action_type,
        codeInfo: result.code_info,
        status: 'Active' as const,
      }));
    } catch (error) {
      logger.error('Error searching recalls:', { error });
      return [];
    }
  }

  /**
   * Get active Class I recalls
   */
  async getActiveRecalls(limit: number = 10): Promise<FDARecall[]> {
    try {
      const response = await this.makeRequest<FDAAPIResponse<FDARecallResult>>('/recall.json', {
        search: 'recall_class:"Class I"',
        limit,
      });

      if (!response.results) {
        return [];
      }

      return response.results.map((result: FDARecallResult): FDARecall => ({
        eventId: result.event_id,
        drugName: result.openfda?.generic_name?.[0] || 'Unknown',
        recallClass: result.recall_class || 'Unknown',
        recallReason: result.reason_for_recall || 'Not specified',
        recallDate: result.recall_initiation_date,
        recallingFirm: result.recalling_firm,
        actionType: result.action_type,
        codeInfo: result.code_info,
        status: 'Ongoing' as const,
      }));
    } catch (error) {
      logger.error('Error getting active recalls:', { error });
      return [];
    }
  }

  /**
   * Search adverse events for a drug
   */
  async searchAdverseEvents(
    drugName: string,
    limit: number = 10
  ): Promise<FDAAdverseEvent[]> {
    try {
      const response = await this.makeRequest<FDAAPIResponse<FDAAdverseEventResult>>('/event.json', {
        search: `patient.drug.generic_name:"${drugName}"`,
        limit,
      });

      if (!response.results) {
        return [];
      }

      return response.results.map((result: FDAAdverseEventResult): FDAAdverseEvent => ({
        eventId: result.safetyreportid,
        drugName: result.patient?.drug?.[0]?.generic_name?.[0] || drugName,
        reactions: result.patient?.reaction?.map((r) => r.reactionmeddrapt || '')?.filter(Boolean) || [],
        severity: result.serious,
        seriousness: {
          isSevere: !!result.serious,
          isSeriousDeath: result.seriousnessdeaths === 1,
          isSeriousLifeThreatening: result.seriousnesslifethreatening === 1,
          isSeriousHospitalization: result.seriousnesshospitalization === 1,
          isSeriousDisability: result.seriousnessdisability === 1,
        },
        patientAge: result.patient?.patientsexmfemaledate?.ageinyears,
        gender: result.patient?.patientsex === 1 ? 'Male' : 'Female',
        outcomeCode: result.primarysource?.qualification,
        reportingDate: result.receivedate,
      }));
    } catch (error) {
      logger.error('Error searching adverse events:', { error });
      return [];
    }
  }

  /**
   * Get only serious adverse events
   */
  async getSeriousAdverseEvents(
    drugName: string,
    limit: number = 10
  ): Promise<FDAAdverseEvent[]> {
    try {
      const response = await this.makeRequest<FDAAPIResponse<FDAAdverseEventResult>>('/event.json', {
        search: `patient.drug.generic_name:"${drugName}" AND seriousness:1`,
        limit,
      });

      if (!response.results) {
        return [];
      }

      return response.results.map((result: FDAAdverseEventResult): FDAAdverseEvent => ({
        eventId: result.safetyreportid,
        drugName: result.patient?.drug?.[0]?.generic_name?.[0] || drugName,
        reactions: result.patient?.reaction?.map((r) => r.reactionmeddrapt || '')?.filter(Boolean) || [],
        severity: result.serious,
        seriousness: {
          isSevere: true,
          isSeriousDeath: result.seriousnessdeaths === 1,
          isSeriousLifeThreatening: result.seriousnesslifethreatening === 1,
          isSeriousHospitalization: result.seriousnesshospitalization === 1,
          isSeriousDisability: result.seriousnessdisability === 1,
        },
        patientAge: result.patient?.patientsexmfemaledate?.ageinyears,
        gender: result.patient?.patientsex === 1 ? 'Male' : 'Female',
        outcomeCode: result.primarysource?.qualification,
        reportingDate: result.receivedate,
      }));
    } catch (error) {
      logger.error('Error getting serious adverse events:', { error });
      return [];
    }
  }

  /**
   * Get drug label information
   */
  async getDrugLabel(drugName: string): Promise<FDADrugLabel | null> {
    try {
      const response = await this.makeRequest<FDAAPIResponse<FDALabelResult>>('/label.json', {
        search: `generic_name:"${drugName}"`,
        limit: 1,
      });

      if (!response.results || response.results.length === 0) {
        return null;
      }

      const result = response.results[0]!;
      return {
        setId: result.set_id,
        drugName: result.generic_name?.[0] || drugName,
        activeIngredients: result.active_ingredient || [],
        indications: result.indications_and_usage?.[0],
        warnings: result.warnings?.[0],
        precautions: result.precautions?.[0],
        dosage: result.dosage_and_administration?.[0],
        contraindications: result.contraindications?.[0],
        interactions: result.drug_interactions?.[0],
        adverseReactions: result.adverse_reactions?.[0],
        storageConditions: result.storage_and_handling?.[0],
        lastUpdated: result.effective_time,
      };
    } catch (error) {
      logger.error('Error getting drug label:', { error });
      return null;
    }
  }

  /**
   * Get drug interactions from label
   */
  async getDrugInteractions(drugName: string): Promise<string | null> {
    try {
      const label = await this.getDrugLabel(drugName);
      return label?.interactions || null;
    } catch (error) {
      logger.error('Error getting drug interactions:', { error });
      return null;
    }
  }

  /**
   * Get warnings and precautions
   */
  async getWarnings(drugName: string): Promise<{ warnings: string | null; precautions: string | null }> {
    try {
      const label = await this.getDrugLabel(drugName);
      return {
        warnings: label?.warnings || null,
        precautions: label?.precautions || null,
      };
    } catch (error) {
      logger.error('Error getting warnings:', { error });
      return { warnings: null, precautions: null };
    }
  }

  /**
   * Batch check multiple drugs for recalls
   */
  async checkMultipleDrugsForRecalls(drugNames: string[]): Promise<Map<string, FDARecall[]>> {
    const results = new Map<string, FDARecall[]>();

    for (const drugName of drugNames) {
      try {
        const recalls = await this.searchRecalls(drugName, 5);
        results.set(drugName, recalls);
      } catch (error) {
        logger.error(`Error checking recalls for ${drugName}:`, { error });
        results.set(drugName, []);
      }
    }

    return results;
  }
}

// Export singleton instance
export const fdaService = new FDAService(FDA_API_KEY);

// Export types and class
export { FDAService };
export type { FDARecall, FDAAdverseEvent, FDADrugLabel };
