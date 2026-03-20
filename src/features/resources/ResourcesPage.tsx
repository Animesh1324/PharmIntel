/**
 * External Resources Page
 * Displays real-time data from FDA, RxNorm, and DailyMed APIs
 */

import { useState } from 'react';
import DOMPurify from 'dompurify';
import { logger } from '../../utils/logger';
/* eslint-disable @typescript-eslint/no-explicit-any */
import { externalAPIService } from '../../services/externalAPIService';
import type { ComprehensiveDrugInfo } from '../../services/externalAPIService';
import styles from './ResourcesPage.module.css';

export default function ResourcesPage() {
  const [drugName, setDrugName] = useState('');
  const [loading, setLoading] = useState(false);
  const [drugInfo, setDrugInfo] = useState<ComprehensiveDrugInfo | null>(null);
  const [activeTab, setActiveTab] = useState<'all' | 'recalls' | 'interactions' | 'label'>('all');

  const handleSearch = async () => {
    if (!drugName.trim()) return;

    setLoading(true);
    try {
      const info = await externalAPIService.getComprehensiveDrugInfo(drugName);
      setDrugInfo(info);
    } catch (error) {
      logger.error('Search error:', { error });
      alert('Failed to fetch drug information. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      handleSearch();
    }
  };

  return (
    <div className={styles['resources-page']}>
      {/* Header */}
      <div className={styles['page-header']}>
        <h1>🌐 External Drug Resources</h1>
        <p className={styles['subtitle']}>
          Real-time data from FDA, RxNorm, and DailyMed databases
        </p>
      </div>

      {/* Search Bar */}
      <div className={styles['search-section']}>
        <div className={styles['search-bar']}>
          <input
            type="text"
            value={drugName}
            onChange={(e) => setDrugName(e.target.value)}
            onKeyPress={handleKeyPress}
            placeholder="Enter drug name (e.g., Metformin, Aspirin, Lisinopril)"
            className={styles['search-input']}
          />
          <button
            onClick={handleSearch}
            disabled={loading || !drugName.trim()}
            className={styles['search-button']}
          >
            {loading ? '🔍 Searching...' : '🔍 Search All Databases'}
          </button>
        </div>

        <div className={styles['api-badges']}>
          <span className={styles['api-badge']}>FDA OpenFDA</span>
          <span className={styles['api-badge']}>NLM RxNorm</span>
          <span className={styles['api-badge']}>NLM DailyMed</span>
        </div>
      </div>

      {/* Loading State */}
      {loading && (
        <div className={styles['loading-state']}>
          <div className={styles['loading-spinner']}></div>
          <p>Fetching data from external databases...</p>
          <p className={styles['loading-detail']}>
            This may take 3-5 seconds as we query multiple APIs
          </p>
        </div>
      )}

      {/* Results */}
      {drugInfo && !loading && (
        <div className={styles['results-section']}>
          {/* Drug Header */}
          <div className={styles['drug-header']}>
            <h2>{drugInfo.drugName}</h2>
            {drugInfo.rxcui && (
              <span className={styles['rxcui-badge']}>RxCUI: {drugInfo.rxcui}</span>
            )}
            <p className={styles['fetch-time']}>
              Fetched: {new Date(drugInfo.fetchedAt).toLocaleString()}
            </p>
          </div>

          {/* Tabs */}
          <div className={styles['tabs']}>
            <button
              className={`${styles['tab']} ${activeTab === 'all' ? styles['tab-active'] : ''}`}
              onClick={() => setActiveTab('all')}
            >
              📊 All Data
            </button>
            <button
              className={`${styles['tab']} ${activeTab === 'recalls' ? styles['tab-active'] : ''}`}
              onClick={() => setActiveTab('recalls')}
            >
              ⚠️ Recalls ({drugInfo.recalls.length})
            </button>
            <button
              className={`${styles['tab']} ${activeTab === 'interactions' ? styles['tab-active'] : ''}`}
              onClick={() => setActiveTab('interactions')}
            >
              🔄 Interactions ({drugInfo.interactions.length})
            </button>
            <button
              className={`${styles['tab']} ${activeTab === 'label' ? styles['tab-active'] : ''}`}
              onClick={() => setActiveTab('label')}
            >
              📄 Drug Label
            </button>
          </div>

          {/* Tab Content */}
          <div className={styles['tab-content']}>
            {/* All Data Tab */}
            {activeTab === 'all' && (
              <div className={styles['all-data']}>
                {/* Recalls Section */}
                {drugInfo.recalls.length > 0 && (
                  <div className={styles['data-section']}>
                    <h3>⚠️ FDA Recalls ({drugInfo.recalls.length})</h3>
                    {drugInfo.recalls.slice(0, 3).map((recall: any, idx: number) => (
                      <div key={idx} className={styles['recall-card']}>
                        <div className={styles['recall-header']}>
                          <span className={`${styles['classification']} ${styles[recall.classification?.replace(' ', '-').toLowerCase()]}`}>
                            {recall.classification}
                          </span>
                          <span className={styles['recall-date']}>
                            {recall.report_date}
                          </span>
                        </div>
                        <p className={styles['recall-reason']}>
                          <strong>Reason:</strong> {recall.reason_for_recall}
                        </p>
                        <p className={styles['recall-firm']}>
                          <strong>Firm:</strong> {recall.recalling_firm}
                        </p>
                      </div>
                    ))}
                  </div>
                )}

                {/* Adverse Events */}
                {drugInfo.adverseEvents.length > 0 && (
                  <div className={styles['data-section']}>
                    <h3>🩺 Adverse Events ({drugInfo.adverseEvents.length})</h3>
                    <p className={styles['section-note']}>
                      Recent adverse events reported to FDA (FAERS)
                    </p>
                    {drugInfo.adverseEvents.slice(0, 3).map((event: any, idx: number) => (
                      <div key={idx} className={styles['event-card']}>
                        <div className={styles['event-header']}>
                          <span className={styles['event-date']}>
                            {event.receivedate}
                          </span>
                          {event.serious === '1' && (
                            <span className={styles['serious-badge']}>Serious</span>
                          )}
                        </div>
                        {event.patient?.reaction && (
                          <div className={styles['reactions']}>
                            <strong>Reactions:</strong>
                            {event.patient.reaction.slice(0, 3).map((r: any, i: number) => (
                              <span key={i} className={styles['reaction-tag']}>
                                {r.reactionmeddrapt}
                              </span>
                            ))}
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                )}

                {/* RxNorm Interactions */}
                {drugInfo.interactions.length > 0 && (
                  <div className={styles['data-section']}>
                    <h3>🔄 Known Interactions ({drugInfo.interactions.length})</h3>
                    {drugInfo.interactions.slice(0, 5).map((interaction: any, idx: number) => (
                      <div key={idx} className={styles['interaction-card']}>
                        <p><strong>Interacts with:</strong> {interaction.minConceptItem?.name}</p>
                        {interaction.interactionPair?.[0] && (
                          <>
                            <p className={styles['severity']}>
                              <strong>Severity:</strong> {interaction.interactionPair[0].severity}
                            </p>
                            <p>{interaction.interactionPair[0].description}</p>
                          </>
                        )}
                      </div>
                    ))}
                  </div>
                )}

                {/* DailyMed Info */}
                {drugInfo.dailyMedInfo && (
                  <div className={styles['data-section']}>
                    <h3>📄 DailyMed Information</h3>
                    <p><strong>Title:</strong> {drugInfo.dailyMedInfo.title}</p>
                    {drugInfo.dailyMedInfo.indications_and_usage && (
                      <div className={styles['drug-section']}>
                        <strong>Indications:</strong>
                        <p dangerouslySetInnerHTML={{ 
                          __html: DOMPurify.sanitize(drugInfo.dailyMedInfo.indications_and_usage.substring(0, 300) + '...') 
                        }} />
                      </div>
                    )}
                  </div>
                )}

                {/* NDC Codes */}
                {drugInfo.ndcCodes.length > 0 && (
                  <div className={styles['data-section']}>
                    <h3>🔢 NDC Codes ({drugInfo.ndcCodes.length})</h3>
                    <div className={styles['ndc-list']}>
                      {drugInfo.ndcCodes.slice(0, 5).map((ndc, idx) => (
                        <span key={idx} className={styles['ndc-code']}>{ndc}</span>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Recalls Tab */}
            {activeTab === 'recalls' && (
              <div className={styles['recalls-tab']}>
                {drugInfo.recalls.length === 0 ? (
                  <div className={styles['empty-state']}>
                    <p>✅ No recalls found for this drug</p>
                  </div>
                ) : (
                  drugInfo.recalls.map((recall: any, idx: number) => (
                    <div key={idx} className={styles['detail-card']}>
                      <div className={styles['card-header']}>
                        <span className={`${styles['classification']} ${styles[recall.classification?.replace(' ', '-').toLowerCase()]}`}>
                          {recall.classification}
                        </span>
                        <span>{recall.status}</span>
                      </div>
                      <h4>{recall.product_description}</h4>
                      <p><strong>Recall Number:</strong> {recall.recall_number}</p>
                      <p><strong>Date:</strong> {recall.report_date}</p>
                      <p><strong>Reason:</strong> {recall.reason_for_recall}</p>
                      <p><strong>Recalling Firm:</strong> {recall.recalling_firm}</p>
                      <p><strong>Quantity:</strong> {recall.product_quantity}</p>
                    </div>
                  ))
                )}
              </div>
            )}

            {/* Interactions Tab */}
            {activeTab === 'interactions' && (
              <div className={styles['interactions-tab']}>
                {drugInfo.interactions.length === 0 ? (
                  <div className={styles['empty-state']}>
                    <p>No interaction data available</p>
                  </div>
                ) : (
                  drugInfo.interactions.map((interaction: any, idx: number) => (
                    <div key={idx} className={styles['detail-card']}>
                      <h4>Interaction with: {interaction.minConceptItem?.name}</h4>
                      {interaction.interactionPair?.map((pair: any, pIdx: number) => (
                        <div key={pIdx} className={styles['interaction-detail']}>
                          <p className={styles['severity']}>
                            <strong>Severity:</strong> {pair.severity}
                          </p>
                          <p>{pair.description}</p>
                          {pair.interactionConcept?.[0]?.sourceConceptItem && (
                            <p className={styles['source']}>
                              <strong>Source:</strong> {pair.interactionConcept[0].sourceConceptItem.name}
                            </p>
                          )}
                        </div>
                      ))}
                    </div>
                  ))
                )}
              </div>
            )}

            {/* Label Tab */}
            {activeTab === 'label' && (
              <div className={styles['label-tab']}>
                {drugInfo.dailyMedInfo ? (
                  <div className={styles['label-content']}>
                    <h3>{drugInfo.dailyMedInfo.title}</h3>
                    
                    {drugInfo.dailyMedInfo.boxed_warning && (
                      <div className={styles['boxed-warning']}>
                        <h4>⚠️ BOXED WARNING</h4>
                        <div dangerouslySetInnerHTML={{ 
                          __html: DOMPurify.sanitize(drugInfo.dailyMedInfo.boxed_warning) 
                        }} />
                      </div>
                    )}

                    {drugInfo.dailyMedInfo.indications_and_usage && (
                      <div className={styles['label-section']}>
                        <h4>Indications and Usage</h4>
                        <div dangerouslySetInnerHTML={{ 
                          __html: DOMPurify.sanitize(drugInfo.dailyMedInfo.indications_and_usage) 
                        }} />
                      </div>
                    )}

                    {drugInfo.dailyMedInfo.dosage_and_administration && (
                      <div className={styles['label-section']}>
                        <h4>Dosage and Administration</h4>
                        <div dangerouslySetInnerHTML={{ 
                          __html: DOMPurify.sanitize(drugInfo.dailyMedInfo.dosage_and_administration) 
                        }} />
                      </div>
                    )}

                    {drugInfo.dailyMedInfo.warnings && (
                      <div className={styles['label-section']}>
                        <h4>Warnings</h4>
                        <div dangerouslySetInnerHTML={{ 
                          __html: DOMPurify.sanitize(drugInfo.dailyMedInfo.warnings) 
                        }} />
                      </div>
                    )}

                    {drugInfo.dailyMedInfo.adverse_reactions && (
                      <div className={styles['label-section']}>
                        <h4>Adverse Reactions</h4>
                        <div dangerouslySetInnerHTML={{ 
                          __html: DOMPurify.sanitize(drugInfo.dailyMedInfo.adverse_reactions) 
                        }} />
                      </div>
                    )}

                    {drugInfo.dailyMedInfo.drug_interactions && (
                      <div className={styles['label-section']}>
                        <h4>Drug Interactions</h4>
                        <div dangerouslySetInnerHTML={{ 
                          __html: DOMPurify.sanitize(drugInfo.dailyMedInfo.drug_interactions) 
                        }} />
                      </div>
                    )}
                  </div>
                ) : (
                  <div className={styles['empty-state']}>
                    <p>No label information available</p>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Errors */}
          {drugInfo.errors.length > 0 && (
            <div className={styles['errors-section']}>
              <h4>⚠️ Partial Data - Some APIs Failed:</h4>
              {drugInfo.errors.map((error, idx) => (
                <p key={idx} className={styles['error-message']}>{error}</p>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Info Section */}
      {!drugInfo && !loading && (
        <div className={styles['info-section']}>
          <h3>🌐 About External Resources</h3>
          <div className={styles['info-grid']}>
            <div className={styles['info-card']}>
              <h4>FDA OpenFDA</h4>
              <p>Access drug recalls, adverse events (FAERS), and drug labels directly from FDA databases.</p>
              <ul>
                <li>Class I, II, III recalls</li>
                <li>Adverse event reports</li>
                <li>Drug labeling information</li>
              </ul>
            </div>

            <div className={styles['info-card']}>
              <h4>NLM RxNorm</h4>
              <p>Normalized drug naming and comprehensive interaction data from the National Library of Medicine.</p>
              <ul>
                <li>Drug interaction checking</li>
                <li>Generic/brand relationships</li>
                <li>NDC code mapping</li>
              </ul>
            </div>

            <div className={styles['info-card']}>
              <h4>NLM DailyMed</h4>
              <p>Official FDA drug labeling and package insert information.</p>
              <ul>
                <li>Full prescribing information</li>
                <li>Medication guides</li>
                <li>Drug images</li>
              </ul>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
