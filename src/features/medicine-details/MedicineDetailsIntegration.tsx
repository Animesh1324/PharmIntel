/**
 * MedicineDetailsIntegration Component
 * Example: How to integrate dosage guidelines into medicine details page
 * Shows full example implementation with dose validation and warnings
 */

import React, { useState, useMemo } from 'react';
import DosageGuidelines from './DosageGuidelines';
import useDosageGuidelines, { type PatientProfile, type PrescriptionData } from '../hooks/useDosageGuidelines';
import styles from './MedicineDetailsIntegration.module.css';

interface MedicineDetailsIntegrationProps {
  medicineID: string;
  medicineName: string;
  patientAge?: number;
}

/**
 * Example: Integrated Medicine Details with Dosage Guidelines
 */
const MedicineDetailsIntegration: React.FC<MedicineDetailsIntegrationProps> = ({
  medicineID,
  medicineName,
  patientAge = 35
}) => {
  const [patientProfile, setPatientProfile] = useState<PatientProfile>({
    age: patientAge,
    weight: 70,
    gender: 'M',
    renalFunction: 'normal',
    hepaticFunction: 'normal',
    pregnancyStatus: false,
  });

  const [prescriptionData, setPrescriptionData] = useState<PrescriptionData>({
    medicineID,
    medicineName,
    dose: 0,
    frequency: 'Once daily',
    durationDays: 7,
    unit: 'mg',
  });

  const {
    validateDose,
    exportSummary,
  } = useDosageGuidelines(prescriptionData, patientProfile);

  const validation = useMemo(() => validateDose(), [validateDose]);

  const handlePrescriptionChange = (field: keyof PrescriptionData, value: string | number | boolean | undefined) => {
    setPrescriptionData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const handlePatientProfileChange = (field: keyof PatientProfile, value: string | number | boolean | undefined) => {
    setPatientProfile(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const handleExportSummary = () => {
    const summary = exportSummary();
    const element = document.createElement('a');
    element.setAttribute('href', 'data:text/plain;charset=utf-8,' + encodeURIComponent(summary));
    element.setAttribute('download', `prescription_${medicineID}.txt`);
    element.style.display = 'none';
    document.body.appendChild(element);
    element.click();
    document.body.removeChild(element);
  };

  const scoreVariantClass =
    validation.safetyScore >= 80
      ? (styles['scoreGood'] || '')
      : validation.safetyScore >= 60
      ? (styles['scoreMedium'] || '')
      : (styles['scoreLow'] || '');

  const getAlertTypeClass = (type: string): string => {
    switch (type) {
      case 'critical':
        return styles['alertCritical'] || '';
      case 'danger':
        return styles['alertDanger'] || '';
      case 'warning':
        return styles['alertWarning'] || '';
      case 'info':
        return styles['alertInfo'] || '';
      default:
        return styles['alertDefault'] || '';
    }
  };

  return (
    <div className={styles['container']}>
      {/* Main Dosage Guidelines Component */}
      <section className={styles['section']}>
        <DosageGuidelines
          medicineID={medicineID}
          medicineName={medicineName}
          patientAge={patientProfile.age}
          patientWeight={patientProfile.weight}
          highlightWarnings={true}
        />
      </section>

      {/* Patient Profile Configuration */}
      <section className={styles['section']}>
        <h3>Patient Profile</h3>
        <div className={styles['profileForm']}>
          <div className={styles['formGroup']}>
            <label>Age</label>
            <input
              type="number"
              min="1"
              max="150"
              value={patientProfile.age}
              onChange={(e) => handlePatientProfileChange('age', parseInt(e.target.value))}
              aria-label="Patient age in years"
              title="Enter patient age (1-150 years)"
            />
          </div>

          <div className={styles['formGroup']}>
            <label>Weight (kg)</label>
            <input
              type="number"
              min="5"
              max="300"
              value={patientProfile.weight}
              onChange={(e) => handlePatientProfileChange('weight', parseFloat(e.target.value))}
              aria-label="Patient weight in kilograms"
              title="Enter patient weight (5-300 kg)"
            />
          </div>

          <div className={styles['formGroup']}>
            <label>Gender</label>
            <select
              value={patientProfile.gender || ''}
              onChange={(e) => handlePatientProfileChange('gender', e.target.value)}
              title="Select patient gender"
              aria-label="Patient gender"
            >
              <option value="M">Male</option>
              <option value="F">Female</option>
              <option value="O">Other</option>
            </select>
          </div>

          <div className={styles['formGroup']}>
            <label>Renal Function</label>
            <select
              value={patientProfile.renalFunction || 'normal'}
              onChange={(e) => handlePatientProfileChange('renalFunction', e.target.value)}
              title="Select patient renal function status"
              aria-label="Patient renal function"
            >
              <option value="normal">Normal</option>
              <option value="mild">Mild Impairment</option>
              <option value="moderate">Moderate Impairment</option>
              <option value="severe">Severe Impairment</option>
            </select>
          </div>

          <div className={styles['formGroup']}>
            <label>Hepatic Function</label>
            <select
              value={patientProfile.hepaticFunction || 'normal'}
              onChange={(e) => handlePatientProfileChange('hepaticFunction', e.target.value)}
              title="Select patient hepatic function status"
              aria-label="Patient hepatic function"
            >
              <option value="normal">Normal</option>
              <option value="mild">Mild Impairment</option>
              <option value="moderate">Moderate Impairment</option>
              <option value="severe">Severe Impairment</option>
            </select>
          </div>

          <div className={styles['formGroup']}>
            <label>
              <input
                type="checkbox"
                checked={patientProfile.pregnancyStatus || false}
                onChange={(e) => handlePatientProfileChange('pregnancyStatus', e.target.checked)}
              />
              {'Pregnant/Nursing'}
            </label>
          </div>
        </div>
      </section>

      {/* Prescription Configuration */}
      <section className={styles['section']}>
        <h3>Prescription Details</h3>
        <div className={styles['prescriptionForm']}>
          <div className={styles['formGroup']}>
            <label>Dose</label>
            <div className={styles['inputRow']}>
              <input
                type="number"
                min="0"
                step="0.5"
                value={prescriptionData.dose}
                onChange={(e) => handlePrescriptionChange('dose', parseFloat(e.target.value))}
                placeholder="Enter dose"
              />
              <select
                value={prescriptionData.unit}
                onChange={(e) => handlePrescriptionChange('unit', e.target.value)}
                title="Select dose unit"
                aria-label="Dose unit"
              >
                <option value="mg">mg</option>
                <option value="g">g</option>
                <option value="mcg">mcg</option>
                <option value="mL">mL</option>
              </select>
            </div>
          </div>

          <div className={styles['formGroup']}>
            <label>Frequency</label>
            <input
              type="text"
              value={prescriptionData.frequency}
              onChange={(e) => handlePrescriptionChange('frequency', e.target.value)}
              placeholder="e.g., Twice daily"
            />
          </div>

          <div className={styles['formGroup']}>
            <label>Duration (days)</label>
            <input
              type="number"
              min="1"
              max="365"
              value={prescriptionData.durationDays}
              onChange={(e) => handlePrescriptionChange('durationDays', parseInt(e.target.value))}
              aria-label="Prescription duration in days"
              title="Enter duration (1-365 days)"
            />
          </div>

          <button className={styles['validateBtn']} onClick={() => {}}>
            Validate Prescription
          </button>
          
          <button className={styles['exportBtn']} onClick={handleExportSummary}>
            Export Summary
          </button>
        </div>
      </section>

      {/* Validation Results */}
      {prescriptionData.dose > 0 && (
        <section className={styles['section']}>
          <h3>Validation Results</h3>

          <div className={styles['resultCard']}>
            {/* Status */}
            <div className={styles['statusBox']}>
              <div className={styles['statusIndicator']}>
                {validation.isValid ? (
                  <div className={styles['checkmark']}>✓</div>
                ) : (
                  <div className={styles['xmark']}>✕</div>
                )}
              </div>
              <div className={styles['statusText']}>
                <strong>Validation: </strong>
                {validation.isValid ? 'PASS' : 'FAIL'}
              </div>
              <div className={styles['safetyScore']}>
                <strong>Safety Score: </strong>
                <progress
                  className={`${styles['scoreProgress']} ${scoreVariantClass}`}
                  max={100}
                  value={validation.safetyScore}
                />
                {validation.safetyScore}/100
              </div>
            </div>

            {/* Alerts */}
            {validation.alerts.length > 0 && (
              <div className={styles['alertsBox']}>
                <h4>Alerts ({validation.alerts.length})</h4>
                {validation.alerts.map((alert, idx) => (
                  <div
                    key={idx}
                    className={`${styles['alert']} ${getAlertTypeClass(alert.type)}`}
                  >
                    <strong>[{alert.type.toUpperCase()}]</strong>
                    <p>{alert.message}</p>
                  </div>
                ))}
              </div>
            )}

            {/* Recommendations */}
            {validation.recommendations.length > 0 && (
              <div className={styles['recommendationsBox']}>
                <h4>Recommendations</h4>
                <ul>
                  {validation.recommendations.map((rec, idx) => (
                    <li key={idx}>{rec}</li>
                  ))}
                </ul>
              </div>
            )}

            {/* Pharmacist Review Flag */}
            {validation.requiresPharmacistReview && (
              <div className={styles['pharmacistReview']}>
                ⚠️ <strong>Pharmacist Review Recommended</strong>
                <p>This prescription should be reviewed by a pharmacist before dispensing.</p>
              </div>
            )}

            {/* Contraindicated Flag */}
            {validation.contraindicated && (
              <div className={styles['contraindicated']}>
                🚨 <strong>CONTRAINDICATED</strong>
                <p>This medication is contraindicated for this patient profile.</p>
              </div>
            )}
          </div>
        </section>
      )}

      {/* Quick Reference Card */}
      <section className={styles['section']}>
        <h3>Quick Reference</h3>
        <div className={styles['quickRef']}>
          <div className={styles['refItem']}>
            <strong>Patient Age Group:</strong>
            <span>
              {patientProfile.age >= 65
                ? 'Elderly (65+)'
                : patientProfile.age < 18
                ? 'Pediatric'
                : 'Adult'}
            </span>
          </div>
          <div className={styles['refItem']}>
            <strong>Total Alerts:</strong>
            <span className={styles['badge']}>{validation.alerts.length}</span>
          </div>
          <div className={styles['refItem']}>
            <strong>Pharmacist Review:</strong>
            <span className={validation.requiresPharmacistReview ? styles['badgeDanger'] : styles['badgeSuccess']}>
              {validation.requiresPharmacistReview ? 'YES' : 'NO'}
            </span>
          </div>
        </div>
      </section>
    </div>
  );
};

export default MedicineDetailsIntegration;
