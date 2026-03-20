import React from 'react';
import { Download, FileText, Loader2 } from 'lucide-react';
import { logger } from '../../utils/logger.ts';
import { PDFService } from '../services/pdfService';

const PrescriptionPDFExport = ({ prescription, variant = 'button', className = '' }) => {
  const [isGenerating, setIsGenerating] = React.useState(false);
  const printRef = React.useRef(null);

  const handleGeneratePDF = async () => {
    setIsGenerating(true);
    
    try {
      // Transform prescription data to PDF format
      const pdfData = {
        id: prescription.id,
        patientName: prescription.patientName,
        patientAge: prescription.patientAge,
        date: prescription.createdAt || prescription.date || new Date().toISOString(),
        medicines: prescription.medicines.map(med => ({
          name: med.medicineName || med.name,
          dosage: med.dosage,
          frequency: med.frequency,
          duration: med.duration,
          instructions: med.instructions
        })),
        doctorName: prescription.doctorName,
        notes: prescription.notes
      };

      // Generate PDF using the service
      PDFService.generatePrescriptionPDF(pdfData);
    } catch (error) {
      logger.error('PDF generation failed:', error);
      alert('Failed to generate PDF. Please try again.');
    } finally {
      setIsGenerating(false);
    }
  };

  const handlePrintVersion = async () => {
    if (!printRef.current) return;
    
    setIsGenerating(true);
    
    try {
      await PDFService.generateFromElement(printRef.current, {
        filename: `prescription-${prescription.patientName.replace(/\s+/g, '-')}-${Date.now()}.pdf`,
        title: `Prescription for ${prescription.patientName}`,
        author: prescription.doctorName || 'AushadhiAI',
        subject: 'Medical Prescription'
      });
    } catch (error) {
      logger.error('PDF generation failed:', error);
      alert('Failed to generate PDF. Please try again.');
    } finally {
      setIsGenerating(false);
    }
  };

  if (variant === 'icon') {
    return (
      <button
        onClick={handleGeneratePDF}
        disabled={isGenerating}
        className={`p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors disabled:opacity-50 ${className}`}
        title="Download as PDF"
      >
        {isGenerating ? (
          <Loader2 className="h-5 w-5 animate-spin text-gray-600 dark:text-gray-400" />
        ) : (
          <Download className="h-5 w-5 text-gray-600 dark:text-gray-400" />
        )}
      </button>
    );
  }

  return (
    <>
      <button
        onClick={handleGeneratePDF}
        disabled={isGenerating}
        className={`
          flex items-center gap-2 px-4 py-2 rounded-lg
          bg-primary-600 hover:bg-primary-700 text-white
          transition-colors disabled:opacity-50 disabled:cursor-not-allowed
          ${className}
        `}
      >
        {isGenerating ? (
          <Loader2 className="h-5 w-5 animate-spin" />
        ) : (
          <FileText className="h-5 w-5" />
        )}
        <span>{isGenerating ? 'Generating...' : 'Download PDF'}</span>
      </button>

      {/* Hidden printable version */}
      <div ref={printRef} className="hidden">
        <PrescriptionPrintView prescription={prescription} />
      </div>
    </>
  );
};

// Printable version component for HTML-to-PDF conversion
const PrescriptionPrintView = ({ prescription }) => {
  return (
    <div className="bg-white p-8 max-w-4xl mx-auto">
      {/* Header */}
      <div className="bg-primary-600 text-white p-6 rounded-t-lg">
        <h1 className="text-3xl font-bold text-center">AushadhiAI</h1>
        <p className="text-center mt-2">Digital Prescription</p>
      </div>

      {/* Prescription Info */}
      <div className="border-x border-b p-6">
        <div className="flex justify-between mb-6">
          <div>
            <p className="text-sm text-gray-600">Prescription ID</p>
            <p className="font-mono font-bold">{prescription.id}</p>
          </div>
          <div className="text-right">
            <p className="text-sm text-gray-600">Date</p>
            <p className="font-semibold">{new Date(prescription.createdAt || prescription.date).toLocaleDateString()}</p>
          </div>
        </div>

        {/* Patient Info */}
        <div className="bg-gray-50 p-4 rounded-lg mb-6">
          <h2 className="font-bold text-lg mb-3">Patient Information</h2>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <p className="text-sm text-gray-600">Name</p>
              <p className="font-semibold">{prescription.patientName}</p>
            </div>
            {prescription.patientAge && (
              <div>
                <p className="text-sm text-gray-600">Age</p>
                <p className="font-semibold">{prescription.patientAge} years</p>
              </div>
            )}
          </div>
        </div>

        {/* Medicines */}
        <div className="mb-6">
          <h2 className="font-bold text-xl mb-4">Prescribed Medicines</h2>
          <table className="w-full border-collapse">
            <thead>
              <tr className="bg-primary-600 text-white">
                <th className="text-left p-3 border">#</th>
                <th className="text-left p-3 border">Medicine</th>
                <th className="text-left p-3 border">Dosage</th>
                <th className="text-left p-3 border">Frequency</th>
                <th className="text-left p-3 border">Duration</th>
              </tr>
            </thead>
            <tbody>
              {prescription.medicines.map((med, idx) => (
                <React.Fragment key={idx}>
                  <tr className="border">
                    <td className="p-3 border">{idx + 1}</td>
                    <td className="p-3 border font-semibold">{med.medicineName || med.name}</td>
                    <td className="p-3 border">{med.dosage}</td>
                    <td className="p-3 border">{med.frequency}</td>
                    <td className="p-3 border">{med.duration}</td>
                  </tr>
                  {med.instructions && (
                    <tr className="border bg-gray-50">
                      <td colSpan={5} className="p-2 pl-12 text-sm text-gray-600 border">
                        <span className="font-semibold">Instructions:</span> {med.instructions}
                      </td>
                    </tr>
                  )}
                </React.Fragment>
              ))}
            </tbody>
          </table>
        </div>

        {/* Notes */}
        {prescription.notes && (
          <div className="mb-6">
            <h3 className="font-bold mb-2">Additional Notes</h3>
            <p className="text-gray-700 bg-yellow-50 p-4 rounded">{prescription.notes}</p>
          </div>
        )}

        {/* Doctor Signature */}
        {prescription.doctorName && (
          <div className="mt-8 text-right">
            <div className="inline-block">
              <div className="border-t-2 border-black pt-2 min-w-[200px]">
                <p className="font-bold">{prescription.doctorName}</p>
                <p className="text-sm text-gray-600">Prescribing Doctor</p>
              </div>
            </div>
          </div>
        )}

        {/* Footer */}
        <div className="mt-8 pt-4 border-t text-center text-sm text-gray-500">
          <p>Generated by AushadhiAI on {new Date().toLocaleString()}</p>
          <p className="mt-1">This is a digital prescription. Please consult your healthcare provider.</p>
        </div>
      </div>
    </div>
  );
};

export default PrescriptionPDFExport;
