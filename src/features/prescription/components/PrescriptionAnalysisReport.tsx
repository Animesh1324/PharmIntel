/**
 * Prescription Analysis Report Component
 * Main component that displays the complete 6-check AI analysis
 */

import type { FC } from 'react';
// @ts-expect-error - JS module
import { GlassCard } from '../../../ui/index.js';
import type { PrescriptionAnalysisReport as ReportType } from '../types/analysisTypes';
import OverallStatusBadge from './OverallStatusBadge';
import PriorityActions from './PriorityActions';
import CheckPanel from './CheckPanel';
import styles from './PrescriptionAnalysisReport.module.css';

interface PrescriptionAnalysisReportProps {
  report: ReportType;
  onApprove?: () => void;
  onReject?: () => void;
  onEdit?: () => void;
}

const PrescriptionAnalysisReport: FC<PrescriptionAnalysisReportProps> = ({
  report,
  onApprove,
  onReject,
  onEdit,
}) => {
  const summary = report.overall_summary;

  // Count flags by severity
  const criticalFlags = summary.critical_flags;
  const warningFlags = summary.warning_flags;
  const totalFlags = summary.total_flags_raised;

  return (
    <div className={styles['container']}>
      {/* Header */}
      <GlassCard glow={true} className={styles['headerCard']}>
        <h2 className={styles['title']}>AI Prescription Analysis Report</h2>
        <p className={styles['subtitle']}>
          Comprehensive 6-check safety analysis completed at{' '}
          {new Date(summary.reviewed_by_ai_at).toLocaleString()}
        </p>
      </GlassCard>

      {/* Overall Status */}
      <OverallStatusBadge
        status={summary.overall_status}
        totalFlags={totalFlags}
        criticalFlags={criticalFlags}
        warningFlags={warningFlags}
      />

      {/* Priority Actions */}
      {summary.priority_actions && summary.priority_actions.length > 0 && (
        <PriorityActions actions={summary.priority_actions} />
      )}

      {/* 6 Safety Checks */}
      <div className={styles['checksContainer']}>
        <h3 className={styles['checksTitle']}>Detailed Safety Checks</h3>

        {/* Check 1: Medication History Conflicts */}
        <CheckPanel
          checkNumber={1}
          title="Medication History Conflicts"
          icon="📜"
          status={getCheckStatus(report.check_1_medication_history_conflicts.status)}
          summary={report.check_1_medication_history_conflicts.summary}
          findings={report.check_1_medication_history_conflicts.findings.map(f => ({
            severity: getSeverityFromConflict(f.conflict_type),
            title: `${f.conflict_type.replace(/_/g, ' ').toUpperCase()}: ${f.drug_name}`,
            detail: f.detail,
            recommendation: f.action_required,
            metadata: [
              ...(f.prior_event_date ? [{ label: 'Prior Event', value: f.prior_event_date }] : []),
              ...(f.prior_outcome ? [{ label: 'Outcome', value: f.prior_outcome }] : []),
            ],
          }))}
          defaultExpanded={report.check_1_medication_history_conflicts.status !== 'clear'}
        />

        {/* Check 2: Drug Interaction Alerts */}
        <CheckPanel
          checkNumber={2}
          title="Drug Interaction Alerts"
          icon="⚗️"
          status={getCheckStatus(report.check_2_drug_interaction_alerts.status)}
          summary={report.check_2_drug_interaction_alerts.summary}
          findings={report.check_2_drug_interaction_alerts.findings.map(f => ({
            severity: getSeverityFromInteraction(f.severity),
            title: `${f.drug_a} + ${f.drug_b}`,
            detail: `${f.effect}${f.qt_prolongation_risk ? ' (QT Prolongation Risk)' : ''}`,
            recommendation: f.management,
            metadata: [
              { label: 'Severity', value: f.severity },
              { label: 'Mechanism', value: f.mechanism },
              { label: 'Source', value: f.source },
            ],
          }))}
          defaultExpanded={report.check_2_drug_interaction_alerts.status !== 'clear'}
        />

        {/* Check 3: Risk Assessment */}
        <CheckPanel
          checkNumber={3}
          title="Risk Score & Assessment"
          icon="⚠️"
          status={getCheckStatus(report.check_3_risk_score.status)}
          summary={report.check_3_risk_score.summary}
          findings={report.check_3_risk_score.findings.map(f => ({
            severity: getSeverityFromRiskLevel(f.risk_level),
            title: `${f.risk_type.replace(/_/g, ' ').toUpperCase()}: ${f.drug_name}`,
            detail: f.trigger_reason,
            recommendation: f.recommendation,
            metadata: [
              { label: 'Risk Level', value: f.risk_level },
              { label: 'Risk Score', value: f.risk_score.toString() },
              { label: 'REMS Required', value: f.rems_required ? 'Yes' : 'No' },
              { label: 'Override Allowed', value: f.override_allowed ? 'Yes' : 'No' },
            ],
          }))}
          defaultExpanded={report.check_3_risk_score.status !== 'clear'}
        />

        {/* Check 4: Dosage Validation */}
        <CheckPanel
          checkNumber={4}
          title="Dosage Validation"
          icon="💊"
          status={getCheckStatus(report.check_4_dosage_validation.status)}
          summary={report.check_4_dosage_validation.summary}
          findings={report.check_4_dosage_validation.findings.map(f => ({
            severity: getSeverityFromVerdict(f.verdict),
            title: `${f.drug_name} - ${f.verdict.toUpperCase()}`,
            detail: `Prescribed: ${f.prescribed_dose} ${f.prescribed_frequency}. Standard: ${f.standard_dose_range}`,
            recommendation: f.adjustment_reason || 'Dose is within normal range',
            metadata: [
              { label: 'Max Daily Dose', value: f.max_daily_dose },
              { label: 'Patient-Adjusted', value: f.patient_adjusted_dose || 'N/A' },
              { label: 'Evidence Level', value: f.evidence_level },
            ],
          }))}
          defaultExpanded={report.check_4_dosage_validation.status !== 'clear'}
        />

        {/* Check 5: Recall & Safety Alerts */}
        <CheckPanel
          checkNumber={5}
          title="Recall & Safety Alerts"
          icon="🚨"
          status={getCheckStatus(report.check_5_recall_and_safety_alerts.status)}
          summary={report.check_5_recall_and_safety_alerts.summary}
          findings={report.check_5_recall_and_safety_alerts.findings.map(f => ({
            severity: getSeverityFromAlert(f.alert_type, f.recall_class),
            title: `${f.alert_type.toUpperCase()}: ${f.drug_name}`,
            detail: f.recall_reason || f.adverse_event || 'See details',
            recommendation: f.action_required,
            metadata: [
              ...(f.recall_class ? [{ label: 'Recall Class', value: f.recall_class }] : []),
              ...(f.faers_signal_score ? [{ label: 'FAERS Score', value: f.faers_signal_score.toString() }] : []),
              { label: 'Shortage', value: f.is_shortage ? 'Yes' : 'No' },
            ],
          }))}
          defaultExpanded={report.check_5_recall_and_safety_alerts.status !== 'clear'}
        />

        {/* Check 6: Pricing & Alternatives */}
        <CheckPanel
          checkNumber={6}
          title="Pricing & Alternatives"
          icon="💰"
          status={getCheckStatus(report.check_6_pricing_and_alternatives.status)}
          summary={report.check_6_pricing_and_alternatives.summary}
          findings={report.check_6_pricing_and_alternatives.findings.map(f => ({
            severity: 'info',
            title: f.drug_name,
            detail: `NADAC: $${f.nadac_price_usd?.toFixed(2) || 'N/A'} | AWP: $${f.awp_price_usd?.toFixed(2) || 'N/A'}`,
            recommendation: f.cost_saving_note || undefined,
            metadata: [
              { label: 'Country', value: f.country },
              { label: 'Shortage', value: f.is_shortage ? 'Yes' : 'No' },
              { label: 'Generic Available', value: f.generic_available ? 'Yes' : 'No' },
              { label: 'Alternatives', value: f.generic_alternatives.length.toString() },
            ],
          }))}
          defaultExpanded={false}
        />

        {report.monitoring_recommendations && (
          <GlassCard className={styles['monitoringCard']}>
            <h4 className={styles['monitoringTitle']}>Monitoring & Counseling Checklist</h4>
            <div className={styles['monitoringGrid']}>
              {report.monitoring_recommendations.tests?.length ? (
                <div>
                  <strong className={styles['monitoringListTitle']}>Labs / Vitals</strong>
                  <ul className={styles['monitoringList']}>
                    {report.monitoring_recommendations.tests.map((item) => (
                      <li key={`test-${item}`}>{item}</li>
                    ))}
                  </ul>
                </div>
              ) : null}

              {report.monitoring_recommendations.followups?.length ? (
                <div>
                  <strong className={styles['monitoringListTitle']}>Follow-ups</strong>
                  <ul className={styles['monitoringList']}>
                    {report.monitoring_recommendations.followups.map((item) => (
                      <li key={`follow-${item}`}>{item}</li>
                    ))}
                  </ul>
                </div>
              ) : null}

              {report.monitoring_recommendations.counseling?.length ? (
                <div>
                  <strong className={styles['monitoringListTitle']}>Counseling Points</strong>
                  <ul className={styles['monitoringList']}>
                    {report.monitoring_recommendations.counseling.map((item) => (
                      <li key={`counsel-${item}`}>{item}</li>
                    ))}
                  </ul>
                </div>
              ) : null}

              {report.monitoring_recommendations.hydrationTips?.length ? (
                <div>
                  <strong className={styles['monitoringListTitle']}>Hydration Guidance</strong>
                  <ul className={styles['monitoringList']}>
                    {report.monitoring_recommendations.hydrationTips.map((item) => (
                      <li key={`hydrate-${item}`}>{item}</li>
                    ))}
                  </ul>
                </div>
              ) : null}

              {report.monitoring_recommendations.lifestyleTips?.length ? (
                <div>
                  <strong className={styles['monitoringListTitle']}>Lifestyle / Activity</strong>
                  <ul className={styles['monitoringList']}>
                    {report.monitoring_recommendations.lifestyleTips.map((item) => (
                      <li key={`life-${item}`}>{item}</li>
                    ))}
                  </ul>
                </div>
              ) : null}
            </div>
          </GlassCard>
        )}

        {report.diet_precaution_engine?.aggregated && (
          <GlassCard className={styles['dietCard']}>
            <h4 className={styles['dietTitle']}>Diet, Hydration, and Lifestyle Precautions</h4>
            <p className={styles['dietSummary']}>{report.diet_precaution_engine.aggregated.summary}</p>
            <div className={styles['dietGrid']}>
              <div>
                <strong className={styles['dietListTitle']}>Avoid Foods</strong>
                <ul className={styles['dietList']}>
                  {report.diet_precaution_engine.aggregated.avoidFoods.slice(0, 6).map((item) => (
                    <li key={`avoid-${item}`}>{item}</li>
                  ))}
                </ul>
              </div>
              <div>
                <strong className={styles['dietListTitle']}>Recommended Foods</strong>
                <ul className={styles['dietList']}>
                  {report.diet_precaution_engine.aggregated.recommendedFoods.slice(0, 6).map((item) => (
                    <li key={`recommended-${item}`}>{item}</li>
                  ))}
                </ul>
              </div>
              {report.diet_precaution_engine.aggregated.hydrationAdvice?.length ? (
                <div>
                  <strong className={styles['dietListTitle']}>Hydration</strong>
                  <ul className={styles['dietList']}>
                    {report.diet_precaution_engine.aggregated.hydrationAdvice.slice(0, 4).map((item) => (
                      <li key={`hydration-${item}`}>{item}</li>
                    ))}
                  </ul>
                </div>
              ) : null}
              {report.diet_precaution_engine.aggregated.lifestylePrecautions?.length ? (
                <div>
                  <strong className={styles['dietListTitle']}>Lifestyle / Activity</strong>
                  <ul className={styles['dietList']}>
                    {report.diet_precaution_engine.aggregated.lifestylePrecautions.slice(0, 6).map((item) => (
                      <li key={`lifestyle-${item}`}>{item}</li>
                    ))}
                  </ul>
                </div>
              ) : null}
            </div>
          </GlassCard>
        )}
      </div>

      {/* Action Buttons */}
      {(onApprove || onReject || onEdit) && (
        <GlassCard className={styles['actionsCard']}>
          <div className={styles['actionsContainer']}>
            {onReject && (
              <button onClick={onReject} className={`${styles['actionButton']} ${styles['rejectButton']}`}>
                ❌ Reject Prescription
              </button>
            )}
            {onEdit && (
              <button onClick={onEdit} className={`${styles['actionButton']} ${styles['editButton']}`}>
                ✏️ Edit & Review
              </button>
            )}
            {onApprove && (
              <button onClick={onApprove} className={`${styles['actionButton']} ${styles['approveButton']}`}>
                ✅ Approve & Dispense
              </button>
            )}
          </div>
        </GlassCard>
      )}

      {/* Disclaimer */}
      <p className={styles['disclaimer']}>{summary.disclaimer}</p>
    </div>
  );
};

export default PrescriptionAnalysisReport;

// Helper functions
function getCheckStatus(status: string): 'clear' | 'warning' | 'critical' {
  if (status === 'critical') return 'critical';
  if (status === 'warning') return 'warning';
  return 'clear';
}

function getSeverityFromConflict(conflictType: string): 'clear' | 'warning' | 'critical' | 'info' {
  if (conflictType === 'allergy_match') return 'critical';
  if (conflictType === 'prior_adverse_reaction') return 'critical';
  if (conflictType === 'duplicate') return 'warning';
  return 'info';
}

function getSeverityFromInteraction(severity: string): 'clear' | 'warning' | 'critical' | 'info' {
  if (severity === 'contraindicated' || severity === 'major') return 'critical';
  if (severity === 'moderate') return 'warning';
  return 'info';
}

function getSeverityFromRiskLevel(level: string): 'clear' | 'warning' | 'critical' | 'info' {
  if (level === 'critical') return 'critical';
  if (level === 'high') return 'critical';
  if (level === 'moderate') return 'warning';
  return 'info';
}

function getSeverityFromVerdict(verdict: string): 'clear' | 'warning' | 'critical' | 'info' {
  if (verdict === 'overdose') return 'critical';
  if (verdict === 'requires_adjustment') return 'warning';
  if (verdict === 'underdose') return 'warning';
  return 'clear';
}

function getSeverityFromAlert(alertType: string, recallClass?: string | null): 'clear' | 'warning' | 'critical' | 'info' {
  if (alertType === 'recall' && recallClass === 'Class I') return 'critical';
  if (alertType === 'recall' && recallClass === 'Class II') return 'warning';
  if (alertType === 'faers_signal') return 'warning';
  return 'info';
}
