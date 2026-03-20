/**
 * PharmaIntel External Data Integration Helper
 * Simplifies API calls to FDA, NLM, WHO, and other sources
 */

import fetch from 'node-fetch';

const API_CONFIG = {
  fda: {
    baseUrl: 'https://api.fda.gov',
    endpoints: {
      drugs: '/drug/ndc.json',
      labels: '/drug/label.json',
      events: '/drug/event.json',
      recalls: '/drug/enforcement.json'
    },
    rateLimit: 1000, // ms between requests
  },
  nlm: {
    baseUrl: 'https://rxnav.nlm.nih.gov/REST',
    endpoints: {
      rxcuiByName: '/rxcui?name={name}',
      aproximateMatch: '/approximateTerm.json?term={term}&maxEntries={limit}',
      relatedByType: '/rxcui/{rxcui}/related.json?tty={tty}',
      interactions: '/interaction.json?rxcui={rxcui}'
    }
  },
  who: {
    baseUrl: 'https://www.whocc.no/atc_ddd_index',
    atcDownload: '/download/'
  },
  cpic: {
    baseUrl: 'https://api.cpicpgx.org/v1',
    endpoints: {
      genes: '/genes',
      drugs: '/drugs',
      guidelines: '/guidelines'
    }
  },
  clinicalTrials: {
    baseUrl: 'https://clinicaltrials.gov/api',
    endpoints: {
      studies: '/v2/studies'
    }
  }
};

class PharmaDataIntegration {
  constructor() {
    this.lastRequestTime = 0;
    this.rateLimt = 1000;
  }

  /**
   * Respect rate limiting
   */
  async enforceRateLimit() {
    const timeSinceLastRequest = Date.now() - this.lastRequestTime;
    if (timeSinceLastRequest < this.rateLimit) {
      await new Promise(resolve => 
        setTimeout(resolve, this.rateLimit - timeSinceLastRequest)
      );
    }
    this.lastRequestTime = Date.now();
  }

  /**
   * Generic API request with error handling
   */
  async request(url, options = {}) {
    await this.enforceRateLimit();
    
    try {
      const response = await fetch(url, {
        timeout: 30000,
        ...options
      });
      
      if (!response.ok) {
        throw new Error(`API Error: ${response.status} ${response.statusText}`);
      }
      
      return await response.json();
    } catch (error) {
      console.error(`Request failed for ${url}:`, error.message);
      throw error;
    }
  }

  /**
   * FDA: Get drug NDC data
   */
  async getFDADrugByName(name, limit = 10) {
    console.log(`🔍 Searching FDA for drug: ${name}`);
    const url = `${API_CONFIG.fda.baseUrl}${API_CONFIG.fda.endpoints.drugs}?search=openfda.brand_name:"${name}"&limit=${limit}`;
    return this.request(url);
  }

  /**
   * FDA: Get adverse events
   */
  async getFDAAdverseEvents(rxcui, limit = 100) {
    console.log(`🔍 Fetching adverse events for RxCUI: ${rxcui}`);
    const url = `${API_CONFIG.fda.baseUrl}${API_CONFIG.fda.endpoints.events}?search=patient.drug.medicinalproduct:"${rxcui}"&limit=${limit}`;
    return this.request(url);
  }

  /**
   * FDA: Get recalls
   */
  async getFDARecalls(ndc = null, limit = 100) {
    console.log(`🔍 Fetching FDA recalls...`);
    let url = `${API_CONFIG.fda.baseUrl}${API_CONFIG.fda.endpoints.recalls}?limit=${limit}`;
    if (ndc) {
      url = `${API_CONFIG.fda.baseUrl}${API_CONFIG.fda.endpoints.recalls}?search=ndc:"${ndc}"&limit=${limit}`;
    }
    return this.request(url);
  }

  /**
   * NLM: Get RxCUI by drug name
   */
  async getNLMRxCUIByName(name) {
    console.log(`🔍 Looking up RxCUI for: ${name}`);
    const url = `${API_CONFIG.nlm.baseUrl}${API_CONFIG.nlm.endpoints.rxcuiByName}`;
    const endpoint = API_CONFIG.nlm.endpoints.rxcuiByName.replace('{name}', encodeURIComponent(name));
    return this.request(`${API_CONFIG.nlm.baseUrl}${endpoint}&xml`);
  }

  /**
   * NLM: Get approximate matches
   */
  async getNLMApproximateMatch(term, limit = 20) {
    console.log(`🔍 Finding approximate matches for: ${term}`);
    const endpoint = API_CONFIG.nlm.endpoints.aproximateMatch
      .replace('{term}', encodeURIComponent(term))
      .replace('{limit}', limit);
    return this.request(`${API_CONFIG.nlm.baseUrl}${endpoint}`);
  }

  /**
   * NLM: Get related drugs by type
   */
  async getNLMRelatedDrugs(rxcui, tty = 'BN') {
    // BN=Brand Name, IN=Ingredient, SBDG=Semantic Branded Drug Group
    console.log(`🔍 Getting ${tty} for RxCUI: ${rxcui}`);
    const endpoint = API_CONFIG.nlm.endpoints.relatedByType
      .replace('{rxcui}', rxcui)
      .replace('{tty}', tty);
    return this.request(`${API_CONFIG.nlm.baseUrl}${endpoint}`);
  }

  /**
   * NLM: Get drug interactions
   */
  async getNLMInteractions(rxcui) {
    console.log(`🔍 Fetching interactions for RxCUI: ${rxcui}`);
    const endpoint = API_CONFIG.nlm.endpoints.interactions.replace('{rxcui}', rxcui);
    return this.request(`${API_CONFIG.nlm.baseUrl}${endpoint}`);
  }

  /**
   * CPIC: Get all genes with guidelines
   */
  async getCPICGenes() {
    console.log(`🔍 Fetching CPIC genes...`);
    const url = `${API_CONFIG.cpic.baseUrl}${API_CONFIG.cpic.endpoints.genes}`;
    return this.request(url);
  }

  /**
   * CPIC: Get drugs with pharmacogenomic guidelines
   */
  async getCPICDrugs() {
    console.log(`🔍 Fetching CPIC drugs...`);
    const url = `${API_CONFIG.cpic.baseUrl}${API_CONFIG.cpic.endpoints.drugs}`;
    return this.request(url);
  }

  /**
   * CPIC: Get specific guidelines
   */
  async getCPICGuidelines(gene, drug) {
    console.log(`🔍 Fetching CPIC guidelines for ${gene}-${drug}...`);
    const url = `${API_CONFIG.cpic.baseUrl}${API_CONFIG.cpic.endpoints.guidelines}?gene.value=${gene}&drug.value=${drug}`;
    return this.request(url);
  }

  /**
   * ClinicalTrials.gov: Search trials
   */
  async searchClinicalTrials(query, pageSize = 100) {
    console.log(`🔍 Searching ClinicalTrials for: ${query}`);
    const url = `${API_CONFIG.clinicalTrials.baseUrl}${API_CONFIG.clinicalTrials.endpoints.studies}?query.condition="${encodeURIComponent(query)}"&pageSize=${pageSize}`;
    return this.request(url);
  }

  /**
   * Format FDA FAERS data for database import
   */
  formatFAERSForImport(faersData) {
    return {
      drug_id: null, // Will be matched via drug name
      adverse_event: faersData.patient?.reaction?.[0]?.reactionmeddrapt?.[0],
      meddra_pt_code: faersData.patient?.reaction?.[0]?.reactionmeddraptversionmec?.[0],
      meddra_soc: null,
      seriousness: faersData.serious?.[0] === '1' ? 'serious' : 'non-serious',
      outcome: faersData.serious?.[0],
      signal_score: null,
      source: 'FAERS'
    };
  }

  /**
   * Format NLM interaction data for database import
   */
  formatNLMInteractionForImport(interaction) {
    return {
      drug_id_a: null,
      drug_id_b: null,
      interaction_type: 'drug-drug',
      severity: this.mapNLMSeverity(interaction.severity),
      mechanism: interaction.mechanism?.[0],
      effect_description: interaction.interact?.[0],
      management: interaction.management?.[0]
    };
  }

  /**
   * Map NLM severity to database values
   */
  mapNLMSeverity(nlmSeverity) {
    const map = {
      'CONTRAINDICATION': 'contraindicated',
      'MAJOR': 'major',
      'MODERATE': 'moderate',
      'MINOR': 'minor'
    };
    return map[nlmSeverity?.toUpperCase?.() || ''] || 'unknown';
  }

  /**
   * Batch request for multiple drugs
   */
  async batchSearchDrugs(drugNames) {
    console.log(`📦 Batch searching ${drugNames.length} drugs...`);
    const results = {};
    
    for (const name of drugNames) {
      try {
        results[name] = await this.getFDADrugByName(name, 5);
      } catch (error) {
        results[name] = { error: error.message };
      }
    }
    
    return results;
  }

  /**
   * Download WHO ATC/DDD data
   */
  async downloadWHOATCDDD() {
    console.log(`📥 Downloading WHO ATC/DDD Index...`);
    const url = `${API_CONFIG.who.baseUrl}${API_CONFIG.who.atcDownload}`;
    console.log(`   URL: ${url}`);
    console.log(`   ℹ️  Manual download required - use browser or wget to download`);
    return url;
  }
}

// Export for use as module
export default PharmaDataIntegration;

// Example usage
const args = process.argv;
const isDirectCall = args[1]?.endsWith('pharma-integration.js');

if (isDirectCall) {
  const integration = new PharmaDataIntegration();
  
  // Example: Search for aspirin
  (async () => {
    try {
      console.log('=== PharmaIntel Data Integration Examples ===\n');
      
      // FDA search
      console.log('1️⃣  FDA Drug Search:');
      console.log('   (Example: await integration.getFDADrugByName("Aspirin", 5))\n');
      
      // NLM search
      console.log('2️⃣  NLM Drug Information:');
      console.log('   (Example: await integration.getNLMApproximateMatch("Aspirin", 5))\n');
      
      // CPIC
      console.log('3️⃣  CPIC Pharmacogenomics:');
      console.log('   (Example: await integration.getCPICGenes())\n');
      
      // WHO
      console.log('4️⃣  WHO ATC/DDD:');
      const whoUrl = await integration.downloadWHOATCDDD();
      console.log(`   URL: ${whoUrl}\n`);
      
      console.log('✅ Integration helper ready for use');
      console.log('📖 See DATA_IMPORT_GUIDE.md for detailed instructions\n');
      
    } catch (error) {
      console.error('Error:', error);
    }
  })();
}
