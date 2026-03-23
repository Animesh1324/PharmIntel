import React, { useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { getPrescriptionHistory, uploadPrescription } from '../../api/index.js';
import { GlassCard, NeoButton } from '../../ui/index.js';
import { logger } from '../../utils/logger.ts';
import PrescriptionCamera from './PrescriptionCamera.jsx';
import PrescriptionFilePicker from './PrescriptionFilePicker.jsx';
import PrescriptionPreview from './PrescriptionPreview.jsx';
import PrescribedMedicinesList from './PrescribedMedicinesList.jsx';
import PrescriptionHistory from './PrescriptionHistory.jsx';
// @ts-ignore - TS component in JS file
import PrescriptionAnalysisReport from './components/PrescriptionAnalysisReport.tsx';
// @ts-ignore - TS component in JS file
import ReminderSuggestions from './ReminderSuggestions.tsx';
// @ts-ignore - TS hook in JS file
import { useOCRExtraction } from './hooks/useOCRExtraction.ts';
import { createAnalysisService } from './aiAnalysisService.ts';
import { gatherAnalysisContext } from './contextDataService.ts';
import { saveAnalysisResults } from './writeBackService.ts';
// @ts-ignore - TS module
import { enhanceAnalysisWithExternalAPIs } from './analysisEnhancer.ts';
// @ts-ignore - TS import in JS file
import { prescriptionToReminderSuggestions, filterNewReminderSuggestions } from '../reminders/prescriptionToReminder.ts';
// @ts-ignore - TS import in JS file
import { reminderService } from '../reminders/reminderService.ts';
import colorSystem from '../../constants/colorSystem.js';
import typographySystem from '../../constants/typographySystem.js';

const DEMO_USER_ID = 'demo-patient-001';
const DEMO_PATIENT_DB_ID = 1;
const EMPTY_HISTORY_BUNDLE = { history: [], analytics: null, patientProfile: null };

const aiAnalysisService = createAnalysisService(import.meta.env.VITE_OPENAI_API_KEY || 'proxy-mode');

function normalizeOcrResult(raw) {
  const result = raw && typeof raw === 'object' ? raw : {};
  const extractedDrugs = Array.isArray(result.extracted_drugs) ? result.extracted_drugs : [];
  const warnings = Array.isArray(result.warnings) ? result.warnings : [];

  return {
    ...result,
    status: typeof result.status === 'string' ? result.status : (extractedDrugs.length > 0 ? 'success' : 'failed'),
    confidence: typeof result.confidence === 'string' ? result.confidence : 'unknown',
    extracted_drugs: extractedDrugs,
    warnings,
  };
}

const GlobalContainer = ({ children }) => (
  <div className="max-w-6xl mx-auto px-4 md:px-6 lg:px-8 mt-10" data-testid="global-container">
    {children}
  </div>
);

const pageStyle = {
  width: '100%',
  maxWidth: '100%',
  margin: 0,
  padding: 0,
  boxSizing: 'border-box',
};

const heroStyle = {
  textAlign: 'center',
  marginBottom: 'var(--space-8)',
};

const heroEyebrowStyle = {
  display: 'inline-flex',
  minHeight: 32,
  alignItems: 'center',
  padding: '0 16px',
  borderRadius: 999,
  background: 'rgba(47, 147, 255, 0.12)',
  color: colorSystem.brand.primaryStrong,
  fontSize: 12,
  fontWeight: 700,
  letterSpacing: '0.08em',
  textTransform: 'uppercase',
  marginBottom: 12,
};

const heroTitleStyle = {
  margin: '12px 0',
  fontSize: '2.5rem',
  fontWeight: 700,
  color: colorSystem.light.textPrimary,
  ...(typographySystem?.hero?.title || {}),
};

const heroCopyStyle = {
  margin: '12px auto 0',
  maxWidth: 720,
  fontSize: '1.05rem',
  lineHeight: 1.6,
};

const sectionTitleStyle = {
  marginTop: 0,
  marginBottom: 12,
  fontSize: '1.2rem',
  color: colorSystem.light.textPrimary,
};

const uploadContainerStyle = {
  display: 'grid',
  gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
  gap: 'var(--space-4)',
  alignItems: 'stretch',
};

const descriptionStyle = {
  marginTop: 0,
  marginBottom: 12,
  color: colorSystem.light.textSecondary,
};

const progressStyle = {
  marginTop: 12,
  display: 'flex',
  flexDirection: 'column',
  gap: 8,
};

const progressBarStyle = {
  width: '100%',
  height: 10,
  background: 'rgba(0,0,0,0.06)',
  borderRadius: 999,
  overflow: 'hidden',
};

const progressFillStyle = {
  height: '100%',
  background: colorSystem.brand.primary,
  transition: 'width 200ms ease',
};

const progressTextStyle = {
  margin: 0,
  color: colorSystem.light.textSecondary,
  fontSize: 14,
};

const pillStackStyle = {
  display: 'flex',
  gap: 8,
  flexWrap: 'wrap',
  alignItems: 'center',
};

const pillStyle = {
  display: 'inline-flex',
  alignItems: 'center',
  gap: 8,
  padding: '6px 12px',
  borderRadius: 999,
  fontSize: 13,
  fontWeight: 700,
};

const successPillStyle = { background: 'rgba(22, 163, 74, 0.12)', color: '#15803d' };
const warningPillStyle = { background: 'rgba(234, 179, 8, 0.14)', color: '#a16207' };
const errorPillStyle = { background: 'rgba(220, 38, 38, 0.12)', color: '#b91c1c' };

const cardHeaderStyle = {
  display: 'flex',
  flexDirection: 'column',
  gap: 8,
  marginBottom: 12,
};

const softNoteStyle = {
  color: colorSystem.light.textSecondary,
  fontSize: 13,
};

const partialActionRowStyle = {
  display: 'flex',
  gap: 12,
  flexWrap: 'wrap',
  marginTop: 12,
};

const statusMessageStyle = (isError) => ({
  marginTop: 16,
  padding: 12,
  borderRadius: 12,
  background: isError ? 'rgba(220,38,38,0.12)' : 'rgba(22,163,74,0.12)',
  color: isError ? '#b91c1c' : '#15803d',
});

function PrescriptionUploadScreen() {
  const location = useLocation();
  const { extractPrescription } = useOCRExtraction();

  const [asset, setAsset] = useState(null);
  const [analysisResult, setAnalysisResult] = useState(null);
  const [ocrStatus, setOcrStatus] = useState(null);
  const [pendingOcrResult, setPendingOcrResult] = useState(null);
  const [historyBundle, setHistoryBundle] = useState(EMPTY_HISTORY_BUNDLE);
  const [statusMessage, setStatusMessage] = useState('');
  const [loadingState, setLoadingState] = useState({
    analyzing: false,
    saving: false,
    step: null,
    message: '',
  });
  const [showReminderSuggestions, setShowReminderSuggestions] = useState(false);
  const [reminderSuggestions, setReminderSuggestions] = useState([]);
  const [prefilledOcrText, setPrefilledOcrText] = useState(null);

  useEffect(() => {
    refreshHistory();
    if (location.state && location.state.ocrText) {
      setPrefilledOcrText(location.state.ocrText);
    }
  }, [location.state]);

  async function refreshHistory() {
    try {
      const bundle = await getPrescriptionHistory({ userId: DEMO_USER_ID });
      setHistoryBundle(
        bundle && typeof bundle === 'object'
          ? {
              ...EMPTY_HISTORY_BUNDLE,
              ...bundle,
              history: Array.isArray(bundle.history) ? bundle.history : [],
            }
          : EMPTY_HISTORY_BUNDLE
      );
    } catch (error) {
      logger.error('Failed to refresh history:', error);
    }
  }

  async function handleFileSelected(file) {
    if (!file) return;

    try {
      setStatusMessage('');
      const uploadedAsset = await uploadPrescription({ file, sourceType: 'file' });
      setAsset(uploadedAsset || file);
      setAnalysisResult(null);
    } catch (error) {
      setStatusMessage(error?.message || 'Upload failed.');
    }
  }

  async function handleCameraCapture(capturedDataUrl) {
    try {
      const uploadedAsset = await uploadPrescription({
        capturedDataUrl,
        sourceType: 'camera',
      });
      setAsset(uploadedAsset || null);
      setAnalysisResult(null);
      setOcrStatus(null);
      setPendingOcrResult(null);
    } catch (error) {
      setStatusMessage(error?.message || 'Capture failed.');
    }
  }

  async function handleAnalyze() {
    if (!asset && !prefilledOcrText) {
      setStatusMessage('Please upload a prescription or use scanner first');
      return;
    }

    try {
      setLoadingState({ analyzing: true, saving: false, step: 'ocr', message: '🔍 Extracting drugs from prescription...' });
      setStatusMessage('');
      setPendingOcrResult(null);
      setAnalysisResult(null);

      let ocrResult;
      if (prefilledOcrText) {
        ocrResult = normalizeOcrResult({
          extracted_drugs: [],
          text: prefilledOcrText,
          status: 'success',
          confidence: 'high',
          warnings: [],
        });
      } else if (asset) {
        const raw = await extractPrescription(asset?.file ?? asset);
        ocrResult = normalizeOcrResult(raw);
      }

      if (!ocrResult) {
        throw new Error('OCR extraction failed.');
      }

      setOcrStatus(ocrResult);

      if (ocrResult.status === 'partial') {
        setPendingOcrResult(ocrResult);
        setLoadingState({ analyzing: false, saving: false, step: 'partial', message: '' });
        return;
      }

      await runAnalysisPipeline(ocrResult);
    } catch (error) {
      setLoadingState({ analyzing: false, saving: false, step: 'error', message: '' });
      setStatusMessage(error?.message || 'Analysis failed.');
    }
  }

  async function runAnalysisPipeline(ocrResult) {
    const normalizedOcrResult = normalizeOcrResult(ocrResult);
    const extractedDrugs = (normalizedOcrResult.extracted_drugs || []).filter(Boolean);

    if (extractedDrugs.length === 0) {
      setLoadingState({ analyzing: false, saving: false, step: 'error', message: '' });
      setStatusMessage('❌ Analysis failed: OCR returned no valid medications to analyze.');
      return;
    }

    logger.info(`✅ OCR complete: ${extractedDrugs.length} drugs extracted`);
    setLoadingState({ analyzing: true, saving: false, step: 'context', message: '📊 Gathering patient data and medical history...' });

    const context = await gatherAnalysisContext(DEMO_PATIENT_DB_ID, extractedDrugs);

    logger.info('✅ Context gathered: patient data, medications, history, interactions, risks');
    setLoadingState({ analyzing: true, saving: false, step: 'analysis', message: '🤖 Running AI safety analysis (6 checks)...' });

    const analysisReportRaw = await aiAnalysisService.analyzePrescription(extractedDrugs, context);
    const analysisReport = analysisReportRaw && typeof analysisReportRaw === 'object' ? analysisReportRaw : {};

    logger.info(`✅ Analysis complete: ${analysisReport?.overall_summary?.overall_status || 'unknown'}`);
    setLoadingState({ analyzing: true, saving: false, step: 'enhancement', message: '🌐 Checking FDA recalls and external databases...' });

    const enhancementRaw = await enhanceAnalysisWithExternalAPIs(analysisReport);
    const enhancementResult = enhancementRaw && typeof enhancementRaw === 'object' ? enhancementRaw : {};
    const enhancedReport =
      enhancementResult?.report && typeof enhancementResult.report === 'object'
        ? enhancementResult.report
        : analysisReport;

    logger.info(
      `✅ Enhancement complete: ${enhancementResult?.enhancementMetadata?.fdaRecallsChecked ? 'FDA recalls checked' : 'FDA check skipped'}, ${
        enhancementResult?.enhancementMetadata?.rxNormVerified ? 'RxNorm verified' : 'RxNorm skipped'
      }`
    );

    setAnalysisResult({
      ocrResult: normalizedOcrResult,
      analysisReport: enhancedReport,
      timestamp: new Date().toISOString(),
      enhancementMetadata: enhancementResult?.enhancementMetadata || {},
      interactionVerifications: enhancementResult?.interactionVerifications || [],
    });

    setLoadingState({ analyzing: false, saving: false, step: 'complete', message: '' });

    const enhancementErrors = enhancementResult?.enhancementMetadata?.errors || [];
    if (enhancementErrors.length > 0) {
      logger.warn('Enhancement warnings:', enhancementErrors);
      setStatusMessage('✅ Analysis complete! (Some external API checks skipped - using AI analysis only)');
    } else {
      setStatusMessage('✅ Analysis complete with FDA recall checking! Review the results below.');
    }

    const suggestionsRaw = prescriptionToReminderSuggestions(enhancedReport);
    const suggestions = Array.isArray(suggestionsRaw) ? suggestionsRaw : [];
    if (suggestions.length > 0) {
      const existingReminders = reminderService.getAllReminders();
      const newSuggestions = filterNewReminderSuggestions(suggestions, existingReminders);
      const safeSuggestions = (Array.isArray(newSuggestions) ? newSuggestions : [])
        .map((item) => ({
          ...(item && typeof item === 'object' ? item : {}),
          title: item?.title ?? 'Untitled',
        }))
        .filter(Boolean);
      if (safeSuggestions.length > 0) {
        setReminderSuggestions(safeSuggestions);
        setShowReminderSuggestions(true);
      }
    }
  }

  async function handleProceedAfterPartial() {
    if (!pendingOcrResult) return;
    setStatusMessage('');
    setLoadingState({ analyzing: true, saving: false, step: 'context', message: '📊 Gathering patient data and medical history...' });
    await runAnalysisPipeline(pendingOcrResult);
    setPendingOcrResult(null);
  }

  function handleRetakeFromPartial() {
    setStatusMessage('Please retake or re-upload the prescription for a clearer scan.');
    setOcrStatus(null);
    setPendingOcrResult(null);
    setAnalysisResult(null);
    setAsset(null);
  }

  async function handleSave() {
    if (!analysisResult?.analysisReport || !analysisResult?.ocrResult) {
      setStatusMessage('No analysis results to save');
      return;
    }

    try {
      setLoadingState((prev) => ({ ...prev, saving: true }));
      setStatusMessage('💾 Saving analysis to database...');

      const result = await saveAnalysisResults(
        DEMO_PATIENT_DB_ID,
        analysisResult.analysisReport,
        analysisResult.ocrResult
      );
      const safeResult = result && typeof result === 'object' ? result : {};

      setStatusMessage(
        `✅ Saved successfully! ${safeResult?.savedPrescriptions ?? 0} prescriptions, ${safeResult?.savedRisks ?? 0} risk findings.`
      );

      await refreshHistory();

      if (!showReminderSuggestions && analysisResult?.analysisReport) {
        const suggestionsRaw = prescriptionToReminderSuggestions(analysisResult.analysisReport);
        const suggestions = Array.isArray(suggestionsRaw) ? suggestionsRaw : [];
        if (suggestions.length > 0) {
          const existingReminders = reminderService.getAllReminders();
          const newSuggestions = filterNewReminderSuggestions(suggestions, existingReminders);
          const safeSuggestions = (Array.isArray(newSuggestions) ? newSuggestions : [])
            .map((item) => ({
              ...(item && typeof item === 'object' ? item : {}),
              title: item?.title ?? 'Untitled',
            }))
            .filter(Boolean);
          if (safeSuggestions.length > 0) {
            setReminderSuggestions(safeSuggestions);
            setShowReminderSuggestions(true);
          }
        }
      }
    } catch (error) {
      logger.error('Save error:', error);
      setStatusMessage(`❌ Save failed: ${error?.message || 'Unknown error'}`);
    } finally {
      setLoadingState((prev) => ({ ...prev, saving: false }));
    }
  }

  async function handleApprove() {
    setStatusMessage('✅ Prescription approved! Ready to dispense.');
    await refreshHistory();
  }

  async function handleReject() {
    const reason = prompt('Enter rejection reason:');
    if (!reason) return;

    setStatusMessage(`❌ Prescription rejected: ${reason}`);
    await refreshHistory();
  }

  function handleEdit() {
    setStatusMessage('📝 Edit mode - modify findings and re-analyze (coming soon)');
  }

  const safeOcrStatus = ocrStatus && typeof ocrStatus === 'object' ? ocrStatus : null;
  const safeExtractedDrugs = Array.isArray(analysisResult?.ocrResult?.extracted_drugs)
    ? analysisResult.ocrResult.extracted_drugs
    : [];

  return (
    <GlobalContainer>
      <div style={pageStyle}>
        <section style={heroStyle}>
          <span style={heroEyebrowStyle}>AI Prescription Analysis</span>
          <h1 style={heroTitleStyle}>Upload, Extract, Analyze, and Dispense with AI</h1>
          <p style={heroCopyStyle}>
            Advanced OCR extracts drugs from prescriptions, then AI runs 6 comprehensive safety checks
            including medication history conflicts, drug interactions, risk assessment, dosage validation,
            recalls, and pricing intelligence.
          </p>
        </section>

        <GlassCard glow={true}>
          <h2 style={sectionTitleStyle}>1. Upload Prescription</h2>
          <div style={uploadContainerStyle}>
            <PrescriptionFilePicker onFileSelected={handleFileSelected} />
            <PrescriptionCamera onCapture={handleCameraCapture} />
          </div>
          {asset && <PrescriptionPreview asset={asset} />}
        </GlassCard>

        {(asset || prefilledOcrText) && !analysisResult && (
          <GlassCard glow={true}>
            <h2 style={sectionTitleStyle}>2. Run AI Analysis</h2>
            <p style={descriptionStyle}>
              Click below to extract drugs and run comprehensive safety checks.
            </p>
            <NeoButton
              loading={loadingState.analyzing}
              onClick={handleAnalyze}
              disabled={loadingState.analyzing}
            >
              {loadingState.analyzing ? `${loadingState.message}` : '🤖 Analyze Prescription'}
            </NeoButton>
            {loadingState.analyzing && (
              <div style={progressStyle}>
                <div style={progressBarStyle}>
                  <div
                    style={{
                      ...progressFillStyle,
                      width:
                        loadingState.step === 'ocr'
                          ? '33%'
                          : loadingState.step === 'context'
                            ? '66%'
                            : '100%',
                    }}
                  />
                </div>
                <p style={progressTextStyle}>{loadingState.message}</p>
              </div>
            )}
          </GlassCard>
        )}

        {safeOcrStatus && (
          <GlassCard glow={safeOcrStatus.status !== 'success'}>
            <div style={cardHeaderStyle}>
              <div style={pillStackStyle}>
                <span
                  style={{
                    ...pillStyle,
                    ...(safeOcrStatus.status === 'success'
                      ? successPillStyle
                      : safeOcrStatus.status === 'partial'
                        ? warningPillStyle
                        : errorPillStyle),
                  }}
                >
                  Status: {safeOcrStatus.status}
                </span>
                <span
                  style={{
                    ...pillStyle,
                    ...(safeOcrStatus.confidence === 'high'
                      ? successPillStyle
                      : safeOcrStatus.confidence === 'medium'
                        ? warningPillStyle
                        : errorPillStyle),
                  }}
                >
                  Confidence: {safeOcrStatus.confidence || 'unknown'}
                </span>
              </div>
              {pendingOcrResult && <span style={softNoteStyle}>Review the warnings before continuing analysis.</span>}
            </div>

            {(safeOcrStatus?.warnings || []).length > 0 && (
              <div style={{ marginTop: 12 }}>
                <strong>Warnings</strong>
                <ul style={{ margin: '8px 0 0 18px', color: colorSystem.light.textSecondary }}>
                  {(safeOcrStatus.warnings || []).map((w, i) => (
                    <li key={i}>{w}</li>
                  ))}
                </ul>
              </div>
            )}

            {(safeOcrStatus?.extracted_drugs || []).length === 0 && (
              <p style={{ marginTop: 8 }}>
                No structured medications were extracted. Try retaking the photo with better lighting or focus.
              </p>
            )}

            {safeOcrStatus.status === 'partial' && (
              <div style={partialActionRowStyle}>
                <NeoButton onClick={handleProceedAfterPartial} disabled={loadingState.analyzing}>
                  Proceed with partial OCR
                </NeoButton>
                <NeoButton onClick={handleRetakeFromPartial} disabled={loadingState.analyzing}>
                  Retake / Re-upload
                </NeoButton>
              </div>
            )}
          </GlassCard>
        )}

        {statusMessage && (
          <div style={statusMessageStyle(statusMessage.includes('❌'))}>
            {statusMessage}
          </div>
        )}

        {analysisResult?.analysisReport && (
          <>
            <PrescriptionAnalysisReport
              report={analysisResult.analysisReport}
              onApprove={handleApprove}
              onReject={handleReject}
              onEdit={handleEdit}
            />

            <GlassCard>
              <NeoButton
                loading={loadingState.saving}
                onClick={handleSave}
                disabled={loadingState.saving}
              >
                {loadingState.saving ? '💾 Saving...' : '💾 Save to Database'}
              </NeoButton>
            </GlassCard>
          </>
        )}

        {analysisResult?.ocrResult && (
          <PrescribedMedicinesList
            medicines={(safeExtractedDrugs || []).map((drug) => {
              if (!drug || typeof drug !== 'object') {
                return {
                  title: 'Untitled',
                  name: 'Untitled',
                  dose: 'Unknown dose',
                  frequency: 'Unknown frequency',
                  route: 'Unknown route',
                  duration: 'Unknown duration',
                  matched: false,
                };
              }
              const safeTitle = drug?.title ?? drug?.drug_name_as_written ?? 'Untitled';
              return {
                title: safeTitle,
                name: safeTitle,
                dose: drug?.dose ?? 'Unknown dose',
                frequency: drug?.frequency ?? 'Unknown frequency',
                route: drug?.route ?? 'Unknown route',
                duration: drug?.duration ?? 'Unknown duration',
                matched: !!drug?.matched_drug_id,
              };
            })}
          />
        )}

        {showReminderSuggestions && reminderSuggestions.length > 0 && (
          <ReminderSuggestions suggestions={reminderSuggestions} />
        )}

        <PrescriptionHistory historyBundle={historyBundle} />
      </div>
    </GlobalContainer>
  );
}

export default PrescriptionUploadScreen;
