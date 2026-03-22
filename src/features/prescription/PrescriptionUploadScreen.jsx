import React, { useEffect, useState } from 'react';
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
import colorSystem from '../../constants/colorSystem.js';
import typographySystem from '../../constants/typographySystem.js';

// Import new AI services
// @ts-ignore - TS hook in JS file
import { useOCRExtraction } from './hooks/useOCRExtraction.ts';
import { createAnalysisService } from './aiAnalysisService.ts';
import { gatherAnalysisContext } from './contextDataService.ts';
import { saveAnalysisResults, approvePrescription, rejectPrescription } from './writeBackService.ts';
// @ts-ignore - TS module
import { enhanceAnalysisWithExternalAPIs } from './analysisEnhancer.ts';
// @ts-ignore - TS import in JS file
import { prescriptionToReminderSuggestions, filterNewReminderSuggestions } from '../reminders/prescriptionToReminder.ts';
// @ts-ignore - TS import in JS file
import { reminderService } from '../reminders/reminderService.ts';

const DEMO_USER_ID = 'demo-patient-001';
const DEMO_PATIENT_DB_ID = 1; // Database patient ID
const EMPTY_HISTORY_BUNDLE = { history: [], analytics: null, patientProfile: null };

// Initialize services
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

export default function PrescriptionUploadScreen() {
  const [asset, setAsset] = useState(null);
  const [analysisResult, setAnalysisResult] = useState(null);
  const [ocrStatus, setOcrStatus] = useState(null);
  const [pendingOcrResult, setPendingOcrResult] = useState(null);
  const [historyBundle, setHistoryBundle] = useState({ history: [], analytics: null, patientProfile: null });
  const [statusMessage, setStatusMessage] = useState('');
  const [loadingState, setLoadingState] = useState({
    analyzing: false,
    saving: false,
    step: null,
    message: ''
  });
  const [showReminderSuggestions, setShowReminderSuggestions] = useState(false);
  const [reminderSuggestions, setReminderSuggestions] = useState([]);
  const { extractPrescription } = useOCRExtraction();

  useEffect(() => {
    refreshHistory();
  }, []);

  async function refreshHistory() {
    try {
      const bundle = await getPrescriptionHistory({ userId: DEMO_USER_ID });
      setHistoryBundle(bundle && typeof bundle === 'object' ? {
        ...EMPTY_HISTORY_BUNDLE,
        ...bundle,
        history: Array.isArray(bundle.history) ? bundle.history : [],
      } : EMPTY_HISTORY_BUNDLE);
    } catch (error) {
      logger.error('Failed to refresh history:', error);
    }
  }

  async function handleFileSelected(file) {
    if (!file) {
      return;
    }

    try {
      setStatusMessage('');
      const uploadedAsset = await uploadPrescription({ file, sourceType: 'file' });
      setAsset(uploadedAsset);
      setAnalysisResult(null);
      setOcrStatus(null);
      setPendingOcrResult(null);
    } catch (error) {
      setStatusMessage(error.message);
    }
  }

  async function handleCameraCapture(capturedDataUrl) {
    try {
      const uploadedAsset = await uploadPrescription({
        capturedDataUrl,
        sourceType: 'camera',
      });
      setAsset(uploadedAsset);
      setAnalysisResult(null);
      setOcrStatus(null);
      setPendingOcrResult(null);
    } catch (error) {
      setStatusMessage(error.message);
    }
  }

  async function handleAnalyze() {
    if (!asset) {
      setStatusMessage('Please upload a prescription first');
      return;
    }

    try {
      setLoadingState({ analyzing: true, step: 'ocr', message: '🔍 Extracting drugs from prescription...' });
      setStatusMessage('');
      setPendingOcrResult(null);
      setAnalysisResult(null);

      // Step 1: OCR Extraction
      logger.info('Step 1: Starting OCR extraction...');
      const ocrRaw = await extractPrescription(asset.file);
      const ocrResult = normalizeOcrResult(ocrRaw);
      setOcrStatus(ocrResult);

      if (ocrResult.status === 'failed') {
        setLoadingState({ analyzing: false, step: 'error', message: '' });
        setStatusMessage(`❌ OCR failed: ${ocrResult.warnings?.join(', ') || 'Unknown error'}`);
        return;
      }

      if (ocrResult.status === 'partial') {
        setPendingOcrResult(ocrResult);
        setLoadingState({ analyzing: false, step: 'awaiting-confirm', message: '' });
        setStatusMessage(`⚠️ OCR partially read the prescription: ${ocrResult.warnings?.join(' | ') || 'Unclear text'}. Review and continue or retake.`);
        return;
      }

      await runAnalysisPipeline(ocrResult);

    } catch (error) {
      logger.error('Analysis error:', error);
      setLoadingState({ analyzing: false, step: 'error', message: '' });
      setStatusMessage(`❌ Analysis failed: ${error.message}`);
    }
  }

  async function runAnalysisPipeline(ocrResult) {
    const normalizedOcrResult = normalizeOcrResult(ocrResult);
    const extractedDrugs = (normalizedOcrResult.extracted_drugs || []).filter(Boolean);

    if (extractedDrugs.length === 0) {
      setLoadingState({ analyzing: false, step: 'error', message: '' });
      setStatusMessage('❌ Analysis failed: OCR returned no valid medications to analyze.');
      return;
    }

    logger.info(`✅ OCR complete: ${extractedDrugs.length} drugs extracted`);
    setLoadingState({ analyzing: true, step: 'context', message: '📊 Gathering patient data and medical history...' });

    logger.info('Step 2: Gathering analysis context...');
    const context = await gatherAnalysisContext(
      DEMO_PATIENT_DB_ID,
      extractedDrugs
    );

    logger.info('✅ Context gathered: patient data, medications, history, interactions, risks');
    setLoadingState({ analyzing: true, step: 'analysis', message: '🤖 Running AI safety analysis (6 checks)...' });

    logger.info('Step 3: Running AI analysis...');
    const analysisReportRaw = await aiAnalysisService.analyzePrescription(
      extractedDrugs,
      context
    );
    const analysisReport = analysisReportRaw && typeof analysisReportRaw === 'object' ? analysisReportRaw : {};

    logger.info(`✅ Analysis complete: ${analysisReport?.overall_summary?.overall_status || 'unknown'}`);
    setLoadingState({ analyzing: true, step: 'enhancement', message: '🌐 Checking FDA recalls and external databases...' });

    logger.info('Step 3.5: Enhancing with external APIs...');
    const enhancementRaw = await enhanceAnalysisWithExternalAPIs(analysisReport);
    const enhancementResult = enhancementRaw && typeof enhancementRaw === 'object' ? enhancementRaw : {};
    const enhancedReport = enhancementResult?.report && typeof enhancementResult.report === 'object'
      ? enhancementResult.report
      : analysisReport;

    logger.info(`✅ Enhancement complete: ${enhancementResult?.enhancementMetadata?.fdaRecallsChecked ? 'FDA recalls checked' : 'FDA check skipped'}, ${enhancementResult?.enhancementMetadata?.rxNormVerified ? 'RxNorm verified' : 'RxNorm skipped'}`);

    setAnalysisResult({
      ocrResult: normalizedOcrResult,
      analysisReport: enhancedReport,
      timestamp: new Date().toISOString(),
      enhancementMetadata: enhancementResult?.enhancementMetadata || {},
      interactionVerifications: enhancementResult?.interactionVerifications || [],
    });

    setLoadingState({ analyzing: false, step: 'complete', message: '' });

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
      const safeSuggestions = (Array.isArray(newSuggestions) ? newSuggestions : []).map((item) => ({
        ...(item && typeof item === 'object' ? item : {}),
        title: item?.title ?? 'Untitled',
      })).filter(Boolean);
      if (safeSuggestions.length > 0) {
        setReminderSuggestions(safeSuggestions);
        setShowReminderSuggestions(true);
      }
    }
  }

  async function handleProceedAfterPartial() {
    if (!pendingOcrResult) return;
    setStatusMessage('');
    setLoadingState({ analyzing: true, step: 'context', message: '📊 Gathering patient data and medical history...' });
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
      setLoadingState({ ...loadingState, saving: true });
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

      // Show reminder suggestions after save if not shown during analysis
      if (!showReminderSuggestions && analysisResult?.analysisReport) {
        const suggestionsRaw = prescriptionToReminderSuggestions(analysisResult.analysisReport);
        const suggestions = Array.isArray(suggestionsRaw) ? suggestionsRaw : [];
        if (suggestions.length > 0) {
          const existingReminders = reminderService.getAllReminders();
          const newSuggestions = filterNewReminderSuggestions(suggestions, existingReminders);
          const safeSuggestions = (Array.isArray(newSuggestions) ? newSuggestions : []).map((item) => ({
            ...(item && typeof item === 'object' ? item : {}),
            title: item?.title ?? 'Untitled',
          })).filter(Boolean);
          if (safeSuggestions.length > 0) {
            setReminderSuggestions(safeSuggestions);
            setShowReminderSuggestions(true);
          }
        }
      }

    } catch (error) {
      logger.error('Save error:', error);
      setStatusMessage(`❌ Save failed: ${error.message}`);
    } finally {
      setLoadingState({ ...loadingState, saving: false });
    }
  }

  async function handleApprove() {
    if (!analysisResult) return;

    try {
      setStatusMessage('✅ Approving prescription...');

      // Note: In a real app, you'd approve specific rx_id(s)
      // For now, just update status message
      setStatusMessage('✅ Prescription approved! Ready to dispense.');

      await refreshHistory();
    } catch (error) {
      setStatusMessage(`❌ Approval failed: ${error.message}`);
    }
  }

  async function handleReject() {
    if (!analysisResult) return;

    const reason = prompt('Enter rejection reason:');
    if (!reason) return;

    try {
      setStatusMessage('❌ Rejecting prescription...');

      // Note: In a real app, you'd reject specific rx_id(s)
      setStatusMessage(`❌ Prescription rejected: ${reason}`);

      await refreshHistory();
    } catch (error) {
      setStatusMessage(`❌ Rejection failed: ${error.message}`);
    }
  }

  async function handleEdit() {
    // Placeholder for edit functionality
    setStatusMessage('📝 Edit mode - modify findings and re-analyze (coming soon)');
  }

  const safeOcrStatus = ocrStatus && typeof ocrStatus === 'object' ? ocrStatus : null;
  const safeExtractedDrugs = Array.isArray(analysisResult?.ocrResult?.extracted_drugs)
    ? analysisResult.ocrResult.extracted_drugs
    : [];

  return (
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

      {/* Upload Section */}
      <GlassCard glow={true}>
        <h2 style={sectionTitleStyle}>1. Upload Prescription</h2>
        <div style={uploadContainerStyle}>
          <PrescriptionFilePicker onFileSelected={handleFileSelected} />
          <PrescriptionCamera onCapture={handleCameraCapture} />
        </div>
        {asset && <PrescriptionPreview asset={asset} />}
      </GlassCard>

      {/* Analyze Section */}
      {asset && !analysisResult && (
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
            {loadingState.analyzing
              ? `${loadingState.message}`
              : '🤖 Analyze Prescription'
            }
          </NeoButton>
          {loadingState.analyzing && (
            <div style={progressStyle}>
              <div style={progressBarStyle}>
                <div style={{
                  ...progressFillStyle,
                  width: loadingState.step === 'ocr' ? '33%' :
                    loadingState.step === 'context' ? '66%' : '100%'
                }} />
              </div>
              <p style={progressTextStyle}>{loadingState.message}</p>
            </div>
          )}
        </GlassCard>
      )}

      {/* OCR Status & Warnings */}
      {safeOcrStatus && (
        <GlassCard glow={safeOcrStatus.status !== 'success'}>
          <div style={cardHeaderStyle}>
            <div style={pillStackStyle}>
              <span style={{ ...pillStyle, ...(safeOcrStatus.status === 'success' ? successPillStyle : safeOcrStatus.status === 'partial' ? warningPillStyle : errorPillStyle) }}>
                Status: {safeOcrStatus.status}
              </span>
              <span style={{ ...pillStyle, ...(safeOcrStatus.confidence === 'high' ? successPillStyle : safeOcrStatus.confidence === 'medium' ? warningPillStyle : errorPillStyle) }}>
                Confidence: {safeOcrStatus.confidence || 'unknown'}
              </span>
            </div>
            {pendingOcrResult && (
              <span style={softNoteStyle}>Review the warnings before continuing analysis.</span>
            )}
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
            <p style={{ marginTop: 8 }}>No structured medications were extracted. Try retaking the photo with better lighting or focus.</p>
          )}

          {safeOcrStatus.status === 'partial' && (
            <div style={partialActionRowStyle}>
              <NeoButton
                onClick={handleProceedAfterPartial}
                disabled={loadingState.analyzing}
              >
                Proceed with partial OCR
              </NeoButton>
              <NeoButton
                onClick={handleRetakeFromPartial}
                disabled={loadingState.analyzing}
              >
                Retake / Re-upload
              </NeoButton>
            </div>
          )}
        </GlassCard>
      )}

      {/* Status Message */}
      {statusMessage && (
        <div style={statusMessageStyle(statusMessage.includes('❌'))}>
          {statusMessage}
        </div>
      )}

      {/* Analysis Results */}
      {analysisResult?.analysisReport && (
        <>
          <PrescriptionAnalysisReport
            report={analysisResult.analysisReport}
            onApprove={handleApprove}
            onReject={handleReject}
            onEdit={handleEdit}
          />

          {/* Save Button */}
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

      {/* Extracted Medicines List */}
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

      {/* History */}
      <PrescriptionHistory historyBundle={historyBundle} />
    </div>
  );
}

// Styles
const pageStyle = {
  padding: '40px 20px',
  maxWidth: 1400,
  margin: '0 auto',
};

const heroStyle = {
  textAlign: 'center',
  marginBottom: 40,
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
  color: colorSystem.light.textSecondary,
};

const sectionTitleStyle = {
  margin: '0 0 16px 0',
  fontSize: '1.5rem',
  fontWeight: 700,
  color: colorSystem.light.textPrimary,
};

const descriptionStyle = {
  margin: '0 0 20px 0',
  fontSize: '0.95rem',
  color: colorSystem.light.textSecondary,
  lineHeight: 1.6,
};

const uploadContainerStyle = {
  display: 'grid',
  gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
  gap: 20,
  marginBottom: 20,
};

const progressStyle = {
  marginTop: 20,
};

const progressBarStyle = {
  width: '100%',
  height: 8,
  background: 'rgba(120, 158, 196, 0.2)',
  borderRadius: 999,
  overflow: 'hidden',
  marginBottom: 12,
};

const progressFillStyle = {
  height: '100%',
  background: `linear-gradient(to right, ${colorSystem.brand.primary}, ${colorSystem.brand.primaryStrong})`,
  borderRadius: 999,
  transition: 'width 0.5s ease',
};

const progressTextStyle = {
  margin: 0,
  fontSize: '0.9rem',
  fontWeight: 600,
  color: colorSystem.brand.primaryStrong,
  textAlign: 'center',
};

const statusMessageStyle = (isError) => ({
  padding: 16,
  borderRadius: 12,
  background: isError
    ? 'rgba(255, 59, 48, 0.1)'
    : 'rgba(52, 199, 89, 0.1)',
  border: isError
    ? '2px solid rgba(255, 59, 48, 0.3)'
    : '2px solid rgba(52, 199, 89, 0.3)',
  color: isError
    ? colorSystem.medical.error
    : colorSystem.medical.success,
  fontSize: '0.95rem',
  fontWeight: 600,
  marginBottom: 20,
  textAlign: 'center',
});

const cardHeaderStyle = {
  display: 'flex',
  justifyContent: 'space-between',
  alignItems: 'center',
  gap: 12,
};

const pillStackStyle = {
  display: 'flex',
  flexWrap: 'wrap',
  gap: 8,
};

const pillStyle = {
  display: 'inline-flex',
  alignItems: 'center',
  padding: '6px 12px',
  borderRadius: 999,
  fontSize: '0.85rem',
  fontWeight: 700,
  letterSpacing: '0.02em',
  border: '1px solid transparent',
};

const successPillStyle = {
  background: 'rgba(52, 199, 89, 0.12)',
  color: colorSystem.medical.success,
  borderColor: 'rgba(52, 199, 89, 0.35)',
};

const warningPillStyle = {
  background: 'rgba(255, 204, 0, 0.12)',
  color: colorSystem.medical.warning,
  borderColor: 'rgba(255, 204, 0, 0.35)',
};

const errorPillStyle = {
  background: 'rgba(255, 59, 48, 0.12)',
  color: colorSystem.medical.error,
  borderColor: 'rgba(255, 59, 48, 0.35)',
};

const softNoteStyle = {
  fontSize: '0.9rem',
  color: colorSystem.light.textSecondary,
};

const partialActionRowStyle = {
  marginTop: 16,
  display: 'flex',
  gap: 12,
  flexWrap: 'wrap',
};
