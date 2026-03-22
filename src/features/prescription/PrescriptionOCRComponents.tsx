/**
 * Prescription OCR Processor Component
 * Integrates OCR service with the prescription upload flow
 */

import React, { useState } from 'react';
import { extractPrescriptionData } from './ocrService';
import type { PrescriptionExtractionResult } from './types/ocrTypes';

interface PrescriptionOCRProcessorProps {
  file: File;
  onComplete: (result: PrescriptionExtractionResult) => void;
  onError: (error: Error) => void;
  onApprove?: () => void;
  onEdit?: () => void;
  onCancel?: () => void;
}

export const PrescriptionOCRProcessor: React.FC<PrescriptionOCRProcessorProps> = ({
  file,
  onComplete,
  onError,
  onApprove,
  onEdit,
  onCancel,
}) => {
  const [result, setResult] = useState<PrescriptionExtractionResult | null>(null);
  const [, setIsProcessing] = useState(false);
  const [, setProgress] = useState(0);

  const processFile = React.useCallback(async () => {
    setIsProcessing(true);
    setProgress(10);

    try {
      // Simulate progress updates
      const progressInterval = setInterval(() => {
        setProgress((prev) => Math.min(prev + 10, 90));
      }, 500);

      // Extract prescription data
      const result = await extractPrescriptionData(file);

      clearInterval(progressInterval);
      setProgress(100);
      setResult(result);

      // Call completion callback
      setTimeout(() => {
        onComplete(result);
        setIsProcessing(false);
      }, 500);

    } catch (error) {
      setIsProcessing(false);
      onError(error as Error);
    }
  }, [file, onComplete, onError]);

  React.useEffect(() => {
    processFile();
  }, [processFile]);

  if (!result) {
    return (
      <div className="extraction-results">
        <div className="results-header">
          <h3>Processing prescription...</h3>
        </div>
      </div>
    );
  }

  const getStatusBadge = () => {
    const badges = {
      success: { label: 'Completed', className: 'badge-success' },
      partial: { label: 'Partial', className: 'badge-warning' },
      failed: { label: 'Failed', className: 'badge-error' },
    };
    return badges[result.status];
  };

  const getConfidenceBadge = () => {
    const badges = {
      high: { label: 'High Confidence', className: 'badge-success' },
      medium: { label: 'Medium Confidence', className: 'badge-warning' },
      low: { label: 'Low Confidence', className: 'badge-error' },
    };
    return badges[result.confidence];
  };

  const statusBadge = getStatusBadge();
  const confidenceBadge = getConfidenceBadge();

  return (
    <div className="extraction-results">
      <div className="results-header">
        <h3>Prescription Extracted</h3>
        <div className="badges">
          <span className={`badge ${statusBadge.className}`}>
            {statusBadge.label}
          </span>
          <span className={`badge ${confidenceBadge.className}`}>
            {confidenceBadge.label}
          </span>
        </div>
      </div>

      {result.warnings.length > 0 && (
        <div className="warnings-section">
          <h4>⚠️ Warnings</h4>
          <ul>
            {result.warnings.map((warning, index) => (
              <li key={index}>{warning}</li>
            ))}
          </ul>
        </div>
      )}

      <div className="drugs-section">
        <h4>💊 Extracted Medications ({result.extracted_drugs.length})</h4>
        
        {result.extracted_drugs.length === 0 ? (
          <p className="no-drugs">No medications could be extracted from this prescription.</p>
        ) : (
          <div className="drugs-list">
            {result.extracted_drugs.map((drug, index) => (
              <div key={index} className="drug-card">
                <div className="drug-header">
                  <h5>{drug.drug_name_as_written}</h5>
                  <span className="confidence-badge">
                    {drug.confidence}% confident
                  </span>
                </div>
                
                <div className="drug-details">
                  <div className="detail-row">
                    <span className="label">Dose:</span>
                    <span className="value">{drug.dose}</span>
                  </div>
                  <div className="detail-row">
                    <span className="label">Frequency:</span>
                    <span className="value">{drug.frequency}</span>
                  </div>
                  <div className="detail-row">
                    <span className="label">Route:</span>
                    <span className="value">{drug.route}</span>
                  </div>
                  {drug.duration && (
                    <div className="detail-row">
                      <span className="label">Duration:</span>
                      <span className="value">{drug.duration}</span>
                    </div>
                  )}
                  {drug.prescriber_note && (
                    <div className="detail-row">
                      <span className="label">Note:</span>
                      <span className="value">{drug.prescriber_note}</span>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {result.metadata && (
        <div className="metadata-section">
          <h4>📋 Prescription Details</h4>
          <div className="metadata-grid">
            {result.metadata.prescriber_name && (
              <div className="metadata-item">
                <span className="label">Prescriber:</span>
                <span className="value">{result.metadata.prescriber_name}</span>
              </div>
            )}
            {result.metadata.rx_number && (
              <div className="metadata-item">
                <span className="label">Rx Number:</span>
                <span className="value">{result.metadata.rx_number}</span>
              </div>
            )}
            {result.metadata.date_written && (
              <div className="metadata-item">
                <span className="label">Date:</span>
                <span className="value">{result.metadata.date_written}</span>
              </div>
            )}
            {result.metadata.patient_name && (
              <div className="metadata-item">
                <span className="label">Patient:</span>
                <span className="value">{result.metadata.patient_name}</span>
              </div>
            )}
          </div>
        </div>
      )}

      <div className="actions">
        {onApprove && (
          <button className="btn btn-primary" onClick={onApprove}>
            Approve & Continue
          </button>
        )}
        {onEdit && (
          <button className="btn btn-secondary" onClick={onEdit}>
            Edit Details
          </button>
        )}
        {onCancel && (
          <button className="btn btn-tertiary" onClick={onCancel}>
            Cancel
          </button>
        )}
      </div>
    </div>
  );
};

