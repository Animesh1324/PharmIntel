import React, { useMemo } from 'react';
import { GlassCard, NeoButton } from '../../ui/index.js';
import colorSystem from '../../constants/colorSystem.js';
import { formatCurrency } from '../../utils/formatUtils.js';
import { useClinicalInsights } from '../../hooks/useClinicalInsights';

export default function PrescriptionAnalysis({ result, onSave, isSaving }) {
  if (!result?.analysis) {
    return null;
  }

  const { analysis, patientProfile } = result;

  // Transform extracted drugs to Clinical Engine format
  const medicinesForEngine = useMemo(() => {
    return (analysis.extracted_drugs || []).map(d => ({
      id: d.drug_name_as_written,
      name: d.drug_name_as_written,
      genericName: d.matched_inn_name
    }));
  }, [analysis.extracted_drugs]);

  // Run Real-time Clinical Safety Check
  const clinicalInsights = useClinicalInsights(medicinesForEngine, patientProfile);

  // Backwards compatibility mapping
  const riskPrediction = analysis.riskPrediction || {
    riskLabel: clinicalInsights.risks || 'Unknown',
    riskScore: clinicalInsights.risks === 'CRITICAL' ? 'High' : (clinicalInsights.risks === 'HIGH' ? 'High' : 'Low'),
    watchouts: clinicalInsights.interactions.map(i => `${i.severity.toUpperCase()}: ${i.description}`)
  };

  const pricing = analysis.pricing || {
    lowestChannel: 'N/A',
    totals: { oneMg: 0, apollo: 0, nppa: 0 }
  };

  const medicineCount = analysis.extracted_drugs?.length || 0;

  return (
    <GlassCard glow={true} floating={true}>
      <span style={eyebrowStyle}>AI analysis & Clinical Reasoning</span>
      <h3 style={titleStyle}>Prescription Intelligence</h3>

      {/* NEW: Clinical Reasoning Trace (Visual Timeline) */}
      {analysis.clinical_reasoning_trace && (
        <div style={{ ...sectionStyle, background: 'linear-gradient(135deg, rgba(37, 99, 235, 0.06), rgba(147, 51, 234, 0.06))', borderRadius: 16, padding: 16, border: '1px solid rgba(255,255,255,0.4)', position: 'relative', overflow: 'hidden' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 12 }}>
            <span style={{ fontSize: 20 }}>🧠</span>
            <strong style={{ ...sectionTitleStyle, color: colorSystem.brand.primaryStrong }}>Clinical Reasoning Trace</strong>
          </div>
          <div style={{ display: 'grid', gap: 12 }}>
            <div style={{ position: 'relative', paddingLeft: 16, borderLeft: `2px solid ${colorSystem.brand.secondary}40` }}>
              <div style={{ fontSize: 11, fontWeight: 700, textTransform: 'uppercase', color: colorSystem.brand.secondary }}>Step 1: Validity</div>
              <div style={{ fontSize: '0.85rem', color: colorSystem.light.textPrimary, marginTop: 4 }}>{analysis.clinical_reasoning_trace.step_1_extraction_validity}</div>
            </div>
            <div style={{ position: 'relative', paddingLeft: 16, borderLeft: `2px solid ${colorSystem.brand.primary}40` }}>
              <div style={{ fontSize: 11, fontWeight: 700, textTransform: 'uppercase', color: colorSystem.brand.primary }}>Step 2: Diagnosis Logic</div>
              <div style={{ fontSize: '0.85rem', color: colorSystem.light.textPrimary, marginTop: 4 }}>{analysis.clinical_reasoning_trace.step_2_diagnosis_inference}</div>
            </div>
            <div style={{ position: 'relative', paddingLeft: 16, borderLeft: `2px solid ${colorSystem.medical.interaction}40` }}>
              <div style={{ fontSize: 11, fontWeight: 700, textTransform: 'uppercase', color: colorSystem.medical.interaction }}>Final Verdict</div>
              <div style={{ fontSize: '0.85rem', color: colorSystem.light.textPrimary, marginTop: 4 }}>{analysis.clinical_reasoning_trace.final_verdict_reasoning}</div>
            </div>
          </div>
        </div>
      )}

      {/* NEW: Comparison & Safety Grid */}
      <div style={metricGridStyle}>
        <MetricCard label="Safety Status" value={clinicalInsights.risks} accent={clinicalInsights.risks === 'CRITICAL' ? colorSystem.medical.critical : colorSystem.medical.safe} />
        <MetricCard label="Interactions" value={String(clinicalInsights.interactions.length)} accent={colorSystem.medical.interaction} />
        <MetricCard label="Lifestyle Rules" value={String(clinicalInsights.lifestyle.length)} accent={colorSystem.brand.secondary} />
      </div>

      {/* NEW: Lifestyle Advice Section */}
      {clinicalInsights.lifestyle.length > 0 && (
        <div style={{ marginTop: 16, padding: 12, borderRadius: 12, background: 'rgba(52, 199, 89, 0.1)', border: `1px solid ${colorSystem.medical.safe}` }}>
          <strong style={{ fontSize: 13, color: colorSystem.medical.safe, textTransform: 'uppercase', letterSpacing: '0.5px' }}>🌿 Lifestyle & Diet Guidance</strong>
          <ul style={{ marginTop: 8, paddingLeft: 16, fontSize: 14, color: colorSystem.light.textPrimary }}>
            {clinicalInsights.lifestyle.map((advice, i) => (
              <li key={i} style={{ marginBottom: 4 }}>{advice}</li>
            ))}
          </ul>
        </div>
      )}

      {/* NEW: Contraindications Alert */}
      {clinicalInsights.contraindications.length > 0 && (
        <div style={{ marginTop: 16, padding: 12, borderRadius: 12, background: 'rgba(255, 59, 48, 0.1)', border: `1px solid ${colorSystem.medical.critical}` }}>
          <strong style={{ fontSize: 13, color: colorSystem.medical.critical, textTransform: 'uppercase', letterSpacing: '0.5px' }}>⛔ CONTRAINDICATIONS DETECTED</strong>
          <ul style={{ marginTop: 8, paddingLeft: 16, fontSize: 14, color: colorSystem.light.textPrimary }}>
            {clinicalInsights.contraindications.map((alert, i) => (
              <li key={i} style={{ marginBottom: 4 }}>{alert}</li>
            ))}
          </ul>
        </div>
      )}

      <div style={sectionStyle}>
        <strong style={sectionTitleStyle}>Estimated spend</strong>
        <p style={copyStyle}>
          1MG: {formatCurrency(pricing.totals.oneMg)} | Apollo: {formatCurrency(pricing.totals.apollo)} |
          NPPA ceiling: {formatCurrency(pricing.totals.nppa)}
        </p>
      </div>

      <div style={sectionStyle}>
        <strong style={sectionTitleStyle}>Doctor notes & clinical risks</strong>
        <ul style={listStyle}>
          {(analysis.parsedPrescription?.doctorNotes || []).map((note) => (
            <li key={note}>{note}</li>
          ))}

          {/* New Check 3 Findings - Visual Cards */}
          {analysis.check_3_risk_score?.findings?.map((f, i) => (
            <div key={`risk-${i}`} style={{
              marginTop: 8,
              padding: '10px 14px',
              background: 'rgba(255, 59, 48, 0.05)',
              borderRadius: 8,
              borderLeft: `3px solid ${colorSystem.medical.interaction}`,
              display: 'flex',
              flexDirection: 'column',
              gap: 4
            }}>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <strong style={{ color: colorSystem.medical.interaction, fontSize: '0.85rem' }}>⚠️ {f.risk_type}</strong>
              </div>
              <span style={{ fontSize: '0.85rem', color: colorSystem.light.textPrimary }}>{f.recommendation}</span>
              {f.trigger_reason && <span style={{ fontSize: '0.75rem', color: colorSystem.light.textSecondary }}>Detected because: {f.trigger_reason}</span>}
            </div>
          ))}

          {/* Fallback for legacy watchouts if no detailed findings */}
          {!analysis.check_3_risk_score && (riskPrediction.watchouts || []).map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
      </div>
      {/* NEW: Check 8 Clinical Monitoring Protocol */}
      {analysis.check_8_clinical_monitoring && (
        <div style={sectionStyle}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            <span style={{ fontSize: 20 }}>🩺</span>
            <strong style={sectionTitleStyle}>Clinical Monitoring Protocol</strong>
          </div>

          {analysis.check_8_clinical_monitoring.required_labs?.length > 0 && (
            <div style={{ marginTop: 8, display: 'grid', gap: 8 }}>
              <strong style={{ fontSize: '0.85rem', color: colorSystem.light.textSecondary, textTransform: 'uppercase' }}>Required Labs</strong>
              {analysis.check_8_clinical_monitoring.required_labs.map((lab, i) => (
                <div key={i} style={{
                  padding: '10px 12px',
                  borderRadius: 8,
                  background: 'rgba(255, 255, 255, 0.4)',
                  borderLeft: `3px solid ${colorSystem.brand.highlight}`
                }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
                    <strong style={{ color: colorSystem.light.textPrimary, fontSize: '0.9rem' }}>{lab.test_name}</strong>
                    <span style={{ fontSize: '0.8rem', padding: '2px 8px', borderRadius: 10, background: 'rgba(255,255,255,0.5)', color: colorSystem.light.textSecondary }}>{lab.frequency}</span>
                  </div>
                  <div style={{ fontSize: '0.8rem', color: colorSystem.light.textSecondary }}>{lab.rationale}</div>
                </div>
              ))}
            </div>
          )}

          {(analysis.check_8_clinical_monitoring.vital_signs_to_watch?.length > 0 || analysis.check_8_clinical_monitoring.symptom_watch_list?.length > 0) && (
            <div style={{ marginTop: 12, display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
              {analysis.check_8_clinical_monitoring.vital_signs_to_watch?.length > 0 && (
                <div style={{ padding: 12, borderRadius: 12, background: 'rgba(36, 185, 159, 0.08)' }}>
                  <strong style={{ display: 'block', color: colorSystem.brand.secondary, fontSize: '0.85rem', marginBottom: 6 }}>❤️ Vitals to Watch</strong>
                  <ul style={{ margin: 0, paddingLeft: 16, fontSize: '0.85rem', color: colorSystem.light.textPrimary }}>
                    {analysis.check_8_clinical_monitoring.vital_signs_to_watch.map((v, i) => <li key={i}>{v}</li>)}
                  </ul>
                </div>
              )}
              {analysis.check_8_clinical_monitoring.symptom_watch_list?.length > 0 && (
                <div style={{ padding: 12, borderRadius: 12, background: 'rgba(223, 91, 103, 0.08)' }}>
                  <strong style={{ display: 'block', color: colorSystem.medical.interaction, fontSize: '0.85rem', marginBottom: 6 }}>⚠️ Alert Symptoms</strong>
                  <ul style={{ margin: 0, paddingLeft: 16, fontSize: '0.85rem', color: colorSystem.light.textPrimary }}>
                    {analysis.check_8_clinical_monitoring.symptom_watch_list.map((s, i) => <li key={i}>{s}</li>)}
                  </ul>
                </div>
              )}
            </div>
          )}
        </div>
      )}
      {/* NEW: Check 7 Lifestyle & Diet Manager */}
      {analysis.check_7_lifestyle_optimization && (
        <div style={sectionStyle}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            <span style={{ fontSize: 20 }}>🥗</span>
            <strong style={sectionTitleStyle}>Lifestyle & Diet Manager</strong>
          </div>

          <p style={{ ...copyStyle, fontStyle: 'italic', marginBottom: 8 }}>
            "{analysis.check_7_lifestyle_optimization.overall_lifestyle_summary}"
          </p>

          {analysis.check_7_lifestyle_optimization.per_drug_guidance.map((drug, i) => (
            <div key={i} style={{ marginBottom: 10, padding: 12, borderRadius: 12, background: 'rgba(255,255,255,0.5)', border: '1px solid rgba(255,255,255,0.6)' }}>
              <strong style={{ color: colorSystem.brand.primaryStrong, display: 'block', marginBottom: 6 }}>{drug.drug_name}</strong>
              <div style={{ display: 'grid', gap: 6 }}>
                {drug.guidance.nutrition_advice.recommended_foods.length > 0 && (
                  <div style={{ fontSize: '0.85rem' }}><span style={{ marginRight: 6 }}>✅</span> <span style={{ color: colorSystem.light.textSecondary }}>Eat: {drug.guidance.nutrition_advice.recommended_foods.join(', ')}</span></div>
                )}
                {drug.guidance.nutrition_advice.foods_to_avoid.length > 0 && (
                  <div style={{ fontSize: '0.85rem' }}><span style={{ marginRight: 6 }}>❌</span> <span style={{ color: colorSystem.medical.interaction }}>Avoid: {drug.guidance.nutrition_advice.foods_to_avoid.join(', ')}</span></div>
                )}
                <div style={{ fontSize: '0.85rem' }}><span style={{ marginRight: 6 }}>💧</span> <span style={{ color: colorSystem.brand.secondary }}>Hydration: {drug.guidance.hydration_guide.daily_water_intake_liters}L ({drug.guidance.hydration_guide.reason})</span></div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Legacy Diet fallback */}
      {!analysis.check_7_lifestyle_optimization && analysis.foodPrecautions?.aggregated ? (
        <div style={sectionStyle}>
          <strong style={sectionTitleStyle}>Diet, hydration, and lifestyle precautions</strong>
          <p style={copyStyle}>{analysis.dietPrecautionSummary}</p>
          <ul style={listStyle}>
            {(analysis.foodPrecautions.aggregated.mealTiming || []).slice(0, 4).map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </div>
      ) : null}

      <div style={sectionStyle}>
        <strong style={sectionTitleStyle}>Recommended actions</strong>
        <ul style={listStyle}>
          {(analysis.recommendedActions || []).map((action) => (
            <li key={action}>{action}</li>
          ))}
          {(analysis.overall_summary?.priority_actions || []).map((action, i) => (
            <li key={`act-${i}`}>{action}</li>
          ))}
        </ul>
      </div>

      <NeoButton loading={isSaving} onClick={onSave}>
        Save prescription analysis
      </NeoButton>
    </GlassCard>
  );
}

function MetricCard({ label, value, accent }) {
  return (
    <div
      style={{
        display: 'grid',
        gap: 8,
        padding: 16,
        borderRadius: 20,
        background: 'rgba(255,255,255,0.68)',
        border: '1px solid rgba(120,158,196,0.2)',
      }}
    >
      <span style={{ fontSize: 12, textTransform: 'uppercase', letterSpacing: '0.08em', color: accent, fontWeight: 700 }}>
        {label}
      </span>
      <strong style={{ color: colorSystem.light.textPrimary, fontSize: '0.95rem' }}>{value}</strong>
    </div>
  );
}

const eyebrowStyle = {
  display: 'inline-flex',
  alignSelf: 'flex-start',
  minHeight: 32,
  alignItems: 'center',
  padding: '0 12px',
  borderRadius: 999,
  background: 'rgba(47, 147, 255, 0.12)',
  color: colorSystem.brand.primaryStrong,
  fontSize: 12,
  fontWeight: 700,
  letterSpacing: '0.08em',
  textTransform: 'uppercase',
};

const titleStyle = { margin: 0, color: colorSystem.light.textPrimary, fontSize: '1.35rem' };
const metricGridStyle = { display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: 16 };
const sectionStyle = { display: 'grid', gap: 8 };
const sectionTitleStyle = { color: colorSystem.light.textPrimary };
const copyStyle = { margin: 0, color: colorSystem.light.textSecondary, lineHeight: 1.7 };
const listStyle = { margin: 0, paddingLeft: 20, color: colorSystem.light.textSecondary, lineHeight: 1.7 };
