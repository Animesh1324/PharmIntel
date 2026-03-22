import React, { useEffect, useState } from 'react';
// LEGACY FILE NOTICE:
// This file is intentionally kept for reference/backward comparison.
// Active implementation is `PrescriptionUploadScreen.jsx` in the same folder.
import { analyzePrescription, getPrescriptionHistory, savePrescriptionAnalysis, uploadPrescription } from '../../api/index.js';
import { GlassCard, NeoButton } from '../../ui/index.js';
import PrescriptionCamera from './PrescriptionCamera.jsx';
import PrescriptionFilePicker from './PrescriptionFilePicker.jsx';
import PrescriptionPreview from './PrescriptionPreview.jsx';
import PrescriptionAnalysis from './PrescriptionAnalysis.jsx';
import PrescribedMedicinesList from './PrescribedMedicinesList.jsx';
import PrescriptionHistory from './PrescriptionHistory.jsx';
import colorSystem from '../../constants/colorSystem.js';
import typographySystem from '../../constants/typographySystem.js';

const DEMO_USER_ID = 'demo-patient-001';

export default function PrescriptionUploadScreen() {
  const [asset, setAsset] = useState(null);
  const [analysisResult, setAnalysisResult] = useState(null);
  const [historyBundle, setHistoryBundle] = useState({ history: [], analytics: null, patientProfile: null });
  const [statusMessage, setStatusMessage] = useState('');
  const [loadingState, setLoadingState] = useState({ analyzing: false, saving: false });

  useEffect(() => {
    refreshHistory();
  }, []);

  async function refreshHistory() {
    const bundle = await getPrescriptionHistory({ userId: DEMO_USER_ID });
    setHistoryBundle(bundle);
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
    } catch (error) {
      setStatusMessage(error.message);
    }
  }

  async function handleCameraCapture(capturedDataUrl) {
    const uploadedAsset = await uploadPrescription({
      capturedDataUrl,
      sourceType: 'camera',
    });
    setAsset(uploadedAsset);
    setAnalysisResult(null);
  }

  async function handleAnalyze() {
    if (!asset) {
      return;
    }

    try {
      setLoadingState((previous) => ({ ...previous, analyzing: true }));
      const result = await analyzePrescription({ userId: DEMO_USER_ID, asset });
      setAnalysisResult(result);
      setStatusMessage('Prescription analyzed successfully.');
    } catch (error) {
      setStatusMessage(error.message);
    } finally {
      setLoadingState((previous) => ({ ...previous, analyzing: false }));
    }
  }

  async function handleSave() {
    if (!analysisResult?.draftRecord) {
      return;
    }

    try {
      setLoadingState((previous) => ({ ...previous, saving: true }));
      await savePrescriptionAnalysis({
        userId: DEMO_USER_ID,
        draftRecord: analysisResult.draftRecord,
      });
      setStatusMessage('Prescription analysis saved to history.');
      await refreshHistory();
    } catch (error) {
      setStatusMessage(error.message);
    } finally {
      setLoadingState((previous) => ({ ...previous, saving: false }));
    }
  }

  return (
    <div style={pageStyle}>
      <section style={heroStyle}>
        <span style={heroEyebrowStyle}>Prescription AI System</span>
        <h1 style={heroTitleStyle}>Prescription upload, OCR, safety analysis, and cost intelligence.</h1>
        <p style={heroCopyStyle}>
          Capture prescriptions from camera or file, map medicines against the master drug database,
          detect risks, compare pricing, and store longitudinal history in one premium workflow.
        </p>
      </section>

      <div style={contentGridStyle}>
        <div style={{ display: 'grid', gap: 20 }}>
          <PrescriptionFilePicker onFileSelected={handleFileSelected} validationMessage={statusMessage} />
          <PrescriptionCamera onCapture={handleCameraCapture} />
        </div>

        <div style={{ display: 'grid', gap: 20 }}>
          <PrescriptionPreview asset={asset} />
          <GlassCard>
            <span style={heroEyebrowStyle}>Next step</span>
            <h3 style={{ margin: 0, color: colorSystem.light.textPrimary, fontSize: typographySystem.scale.title }}>
              Run full AI analysis
            </h3>
            <p style={{ margin: 0, color: colorSystem.light.textSecondary, lineHeight: 1.7 }}>
              OCR extraction includes medicine names, strength, dosage, frequency, and doctor notes.
            </p>
            <NeoButton loading={loadingState.analyzing} onClick={handleAnalyze}>
              Analyze prescription
            </NeoButton>
          </GlassCard>
        </div>
      </div>

      <PrescriptionAnalysis
        isSaving={loadingState.saving}
        onSave={handleSave}
        result={analysisResult}
      />

      <PrescribedMedicinesList medicines={analysisResult?.analysis?.mapping?.mappedMedicines || []} />
      <PrescriptionHistory history={historyBundle.history} />
    </div>
  );
}

const pageStyle = {
  display: 'grid',
  gap: 24,
};

const heroStyle = {
  display: 'grid',
  gap: 12,
  padding: 32,
  borderRadius: 32,
  background:
    'radial-gradient(circle at top left, rgba(108,200,255,0.22), transparent 34%), linear-gradient(180deg, rgba(255,255,255,0.95), rgba(236,245,252,0.9))',
  boxShadow: '0 28px 64px rgba(18,48,90,0.16)',
};

const heroEyebrowStyle = {
  display: 'inline-flex',
  alignSelf: 'flex-start',
  minHeight: 34,
  alignItems: 'center',
  padding: '0 12px',
  borderRadius: 999,
  background: 'rgba(47,147,255,0.12)',
  color: colorSystem.brand.primaryStrong,
  fontSize: 12,
  fontWeight: 700,
  letterSpacing: '0.08em',
  textTransform: 'uppercase',
};

const heroTitleStyle = {
  margin: 0,
  color: colorSystem.light.textPrimary,
  fontSize: typographySystem.scale.display,
  lineHeight: 0.98,
  letterSpacing: typographySystem.tracking.tight,
};

const heroCopyStyle = {
  margin: 0,
  maxWidth: 780,
  color: colorSystem.light.textSecondary,
  fontSize: typographySystem.scale.bodyLg,
  lineHeight: 1.75,
};

const contentGridStyle = {
  display: 'grid',
  gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))',
  gap: 20,
};
