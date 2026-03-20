/**
 * DosageGuidelines Component
 * Displays dosage information with age-appropriate recommendations and warnings
 */

import React, { useState, useMemo } from 'react';
import styles from './DosageGuidelines.module.css';
import {
  getDosageGuidelinesForMedicine,
  getDoseRangeForAgeGroup,
  getMaxDailyDose,
  getDoseWarnings,
  getElderlyWarnings,
  getSpecialInstructions,
  validateDoseForAge,
  generateDosageReport,
} from '../../db/utils/dosageGuidelinesUtils';

interface DosageGuidelinesProps {
  medicineID: string;
  medicineName: string;
  patientAge?: number;
  patientWeight?: number;
  compact?: boolean; // Show only essential info
  highlightWarnings?: boolean;
  onDoseValidation?: (result: DoseValidationResult) => void;
}

interface DoseValidationInput {
  dose: number;
  frequency: string;
  unit: string;
}

interface DoseValidationResult {
  valid: boolean;
  message: string;
  warnings: string[];
  recommendations?: string;
}

const DosageGuidelines: React.FC<DosageGuidelinesProps> = ({
  medicineID,
  medicineName,
  patientAge = 35,
  patientWeight,
  compact = false,
  highlightWarnings = true,
  onDoseValidation
}) => {
  const [doseInput, setDoseInput] = useState<DoseValidationInput>({
    dose: 0,
    frequency: '',
    unit: 'mg'
  });

  const [showDetailedReport, setShowDetailedReport] = useState(false);

  // Get all dosage data
  const guideline = useMemo(
    () => getDosageGuidelinesForMedicine(medicineID),
    [medicineID]
  );

  const doseRange = useMemo(
    () => getDoseRangeForAgeGroup(medicineID, patientAge),
    [medicineID, patientAge]
  );

  const maxDailyDose = useMemo(
    () => getMaxDailyDose(medicineID),
    [medicineID]
  );

  const doseWarnings = useMemo(
    () => getDoseWarnings(medicineID),
    [medicineID]
  );

  const elderlyWarnings = useMemo(
    () => patientAge >= 65 ? getElderlyWarnings(medicineID) : [],
    [medicineID, patientAge]
  );

  const frequencyOptions = useMemo(
    () => guideline?.frequency.options || [],
    [guideline]
  );

  const specialInstructions = useMemo(
    () => getSpecialInstructions(medicineID),
    [medicineID]
  );

  // Validation
  const validationResult = useMemo(() => {
    if (doseInput.dose === 0) return null;
    return validateDoseForAge(medicineID, patientAge, doseInput.dose);
  }, [medicineID, patientAge, doseInput.dose]);

  const handleValidateDose = () => {
    if (validationResult && onDoseValidation) {
      onDoseValidation(validationResult);
    }
  };

  if (!guideline) {
    return (
      <div className={styles['container']}>
        <div className={styles['noData']}>
          <p>No dosage guidelines available for {medicineName}</p>
        </div>
      </div>
    );
  }

  // Determine age group label
  const getAgeGroupLabel = () => {
    if (patientAge >= 65) return 'Elderly';
    if (patientAge < 18) return 'Pediatric';
    return 'Adult';
  };

  if (compact) {
    return (
      <div className={styles['containerCompact']}>
        <div className={styles['header']}>
          <h3>Dosage</h3>
          <span className={styles['ageGroup']}>{getAgeGroupLabel()}</span>
        </div>

        {doseRange && (
          <div className={styles['quickInfo']}>
            <div className={styles['doseInfo']}>
              <span className={styles['label']}>Range:</span>
              <span className={styles['value']}>
                {doseRange.min}–{doseRange.max} {doseRange.unit}
              </span>
            </div>
            {doseRange.typical && (
              <div className={styles['doseInfo']}>
                <span className={styles['label']}>Typical:</span>
                <span className={styles['value']}>{doseRange.typical}</span>
              </div>
            )}
            {guideline.frequency.typical && (
              <div className={styles['doseInfo']}>
                <span className={styles['label']}>Frequency:</span>
                <span className={styles['value']}>{guideline.frequency.typical}</span>
              </div>
            )}
          </div>
        )}

        {doseWarnings.length > 0 && highlightWarnings && (
          <div className={styles['warningsContainer']}>
            {doseWarnings.slice(0, 2).map((warning, idx) => (
              <div key={idx} className={styles['warningBadge']}>
                ⚠️ {warning.substring(0, 100)}...
              </div>
            ))}
            {doseWarnings.length > 2 && (
              <div className={styles['moreWarnings']}>
                +{doseWarnings.length - 2} more warnings
              </div>
            )}
          </div>
        )}
      </div>
    );
  }

  return (
    <div className={styles['container']}>
      {/* Header */}
      <div className={styles['header']}>
        <h2>Dosage Guidelines for {medicineName}</h2>
        <div className={styles['patientInfo']}>
          Age: <strong>{patientAge}</strong> · 
          Group: <strong>{getAgeGroupLabel()}</strong>
          {patientWeight && <> · Weight: <strong>{patientWeight} kg</strong></>}
        </div>
      </div>

      {/* Age-Specific Dose Range */}
      {doseRange && (
        <section className={styles['section']}>
          <h3>Recommended Dose</h3>
          <div className={styles['doseCard']}>
            <div className={styles['doseRow']}>
              <div className={styles['doseField']}>
                <label>Minimum:</label>
                <div className={styles['doseValue']}>
                  <span className={styles['number']}>{doseRange.min}</span>
                  <span className={styles['unit']}>{doseRange.unit}</span>
                </div>
              </div>
              <div className={styles['doseField']}>
                <label>Maximum:</label>
                <div className={styles['doseValue']}>
                  <span className={styles['number']}>{doseRange.max}</span>
                  <span className={styles['unit']}>{doseRange.unit}</span>
                </div>
              </div>
            </div>

            {doseRange.typical && (
              <div className={styles['typical']}>
                <strong>Typical Dose:</strong> {doseRange.typical}
              </div>
            )}

            {doseRange.warning && patientAge >= 65 && (
              <div className={styles['warning']}>
                <strong>⚠️ Elderly Caution:</strong> {doseRange.warning}
              </div>
            )}
          </div>
        </section>
      )}

      {/* Maximum Daily Dose */}
      {maxDailyDose && (
        <section className={styles['section']}>
          <h3>Maximum Daily Dose</h3>
          <div className={styles['maxDoseBox']}>
            <div className={styles['maxDoseValue']}>
              <span className={styles['number']}>{maxDailyDose.value}</span>
              <span className={styles['unit']}>{maxDailyDose.unit}</span>
            </div>
            {guideline.maxDailyDose.note && (
              <p className={styles['note']}>{guideline.maxDailyDose.note}</p>
            )}
          </div>
        </section>
      )}

      {/* Frequency */}
      <section className={styles['section']}>
        <h3>Dosing Frequency</h3>
        <div className={styles['frequencyBox']}>
          <div className={styles['typical']}>
            <strong>Recommended:</strong> {guideline.frequency.typical}
          </div>
          {frequencyOptions.length > 0 && (
            <div className={styles['options']}>
              <strong>Acceptable Options:</strong>
              <ul>
                {frequencyOptions.map((option, idx) => (
                  <li key={idx}>{option}</li>
                ))}
              </ul>
            </div>
          )}
          {guideline.frequency.warning && (
            <div className={styles['cautionBox']}>
              <strong>⚠️ Important:</strong> {guideline.frequency.warning}
            </div>
          )}
        </div>
      </section>

      {/* Dose Warnings */}
      {doseWarnings.length > 0 && highlightWarnings && (
        <section className={styles['section']}>
          <h3>Dose Warnings ({doseWarnings.length})</h3>
          <div className={styles['warningsList']}>
            {doseWarnings.map((warning, idx) => {
              const isCritical = warning.includes('CRITICAL') ||
                warning.includes('CONTRAINDICATED') ||
                warning.includes('FATAL');
              return (
                <div
                  key={idx}
                  className={`${styles['warningItem']} ${isCritical ? styles['critical'] : ''}`}
                >
                  {warning}
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* Elderly Specific Warnings */}
      {elderlyWarnings.length > 0 && patientAge >= 65 && (
        <section className={styles['section']}>
          <h3>🚨 Elderly-Specific Warnings</h3>
          <div className={styles['elderlyWarnings']}>
            {elderlyWarnings.map((warning, idx) => (
              <div key={idx} className={styles['elderlyWarning']}>
                {warning}
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Dose Validator */}
      <section className={styles['section']}>
        <h3>Validate a Dose</h3>
        <div className={styles['validator']}>
          <div className={styles['inputGroup']}>
            <label>Proposed Dose:</label>
            <div className={styles['inputRow']}>
              <input
                type="number"
                min="0"
                step="0.5"
                value={doseInput.dose}
                onChange={(e) =>
                  setDoseInput({ ...doseInput, dose: parseFloat(e.target.value) })
                }
                placeholder="Enter dose"
              />
              <select
                value={doseInput.unit}
                onChange={(e) =>
                  setDoseInput({ ...doseInput, unit: e.target.value })
                }
                title="Select dose unit"
                aria-label="Dose unit (mg, g, mcg)"
              >
                <option>mg</option>
                <option>g</option>
                <option>mcg</option>
              </select>
            </div>
          </div>

          <div className={styles['inputGroup']}>
            <label>Frequency:</label>
            <select
              value={doseInput.frequency}
              onChange={(e) =>
                setDoseInput({ ...doseInput, frequency: e.target.value })
              }
              title="Select medication frequency"
              aria-label="Medication frequency"
            >
              <option value="">Select frequency</option>
              {frequencyOptions.map((opt, idx) => (
                <option key={idx} value={opt}>
                  {opt}
                </option>
              ))}
            </select>
          </div>

          <button
            className={styles['validateBtn']}
            onClick={handleValidateDose}
            disabled={doseInput.dose === 0}
          >
            Validate Dose
          </button>

          {validationResult && (
            <div
              className={`${styles['validationResult']} ${
                validationResult.valid ? styles['valid'] : styles['invalid']
              }`}
            >
              <div className={styles['message']}>{validationResult.message}</div>
              {validationResult.warnings.length > 0 && (
                <div className={styles['warnings']}>
                  {validationResult.warnings.map((w, idx) => (
                    <div key={idx}>{w}</div>
                  ))}
                </div>
              )}
              {validationResult.recommendations && (
                <div className={styles['recommendation']}>
                  💡 {validationResult.recommendations}
                </div>
              )}
            </div>
          )}
        </div>
      </section>

      {/* Special Instructions */}
      {specialInstructions && Object.keys(specialInstructions).length > 0 && (
        <section className={styles['section']}>
          <h3>Special Instructions</h3>
          <div className={styles['instructionsList']}>
            {Object.entries(specialInstructions).map(([key, value]) => (
              <div key={key} className={styles['instructionItem']}>
                <strong>{key.replace(/_/g, ' ')}:</strong>
                <p>{value}</p>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Detailed Report */}
      <section className={styles['section']}>
        <button
          className={styles['reportBtn']}
          onClick={() => setShowDetailedReport(!showDetailedReport)}
        >
          {showDetailedReport ? '▼' : '▶'} {'Generate Detailed Report'}
        </button>
        {showDetailedReport && (
          <pre className={styles['report']}>
            {generateDosageReport(medicineID, patientAge)}
          </pre>
        )}
      </section>
    </div>
  );
};

export default DosageGuidelines;
