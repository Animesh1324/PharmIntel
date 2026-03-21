/**
 * PDF Service
 * Utilities for generating PDF documents from prescriptions, comparisons, and reports
 */

import { logger } from '../../utils/logger';

type JsPDFModule = typeof import('jspdf');
type Html2CanvasModule = typeof import('html2canvas');

let pdfDepsPromise:
  | Promise<{ jsPDF: JsPDFModule['default']; html2canvas: Html2CanvasModule['default'] }>
  | null = null;

async function loadPdfDeps() {
  if (!pdfDepsPromise) {
    pdfDepsPromise = Promise.all([import('jspdf'), import('html2canvas')]).then(
      ([jsPDFMod, html2canvasMod]) => ({
        jsPDF: jsPDFMod.default,
        html2canvas: html2canvasMod.default,
      })
    );
  }

  return pdfDepsPromise;
}

export interface PDFOptions {
  filename: string;
  title: string;
  author?: string;
  subject?: string;
}

export interface PrescriptionData {
  id: string;
  patientName: string;
  patientAge?: number;
  date: string;
  medicines: Array<{
    name: string;
    dosage: string;
    frequency: string;
    duration: string;
    instructions?: string;
  }>;
  doctorName?: string;
  notes?: string;
}

export interface Medicine {
  id: number | string;
  name: string;
  dosage: string;
  uses: string;
  sideEffects: string;
  price?: number;
  category?: string;
}

/**
 * PDF Generation Service
 */
export class PDFService {
  /**
   * Generate PDF from HTML element
   */
  static async generateFromElement(
    element: HTMLElement,
    options: PDFOptions
  ): Promise<void> {
    const { jsPDF, html2canvas } = await loadPdfDeps();

    try {
      const canvas = await html2canvas(element, {
        scale: 2,
        logging: false,
        useCORS: true,
        backgroundColor: '#ffffff'
      });
      
      const imgData = canvas.toDataURL('image/png');
      const pdf = new jsPDF('p', 'mm', 'a4');
      const pdfWidth = pdf.internal.pageSize.getWidth();
      const pdfHeight = (canvas.height * pdfWidth) / canvas.width;
      
      // Add metadata
      pdf.setProperties({
        title: options.title,
        subject: options.subject || options.title,
        author: options.author || 'AushadhiAI',
        creator: 'AushadhiAI'
      });
      
      // Handle multi-page if content is too long
      if (pdfHeight > pdf.internal.pageSize.getHeight()) {
        let heightLeft = pdfHeight;
        let position = 0;
        
        pdf.addImage(imgData, 'PNG', 0, position, pdfWidth, pdfHeight);
        heightLeft -= pdf.internal.pageSize.getHeight();
        
        while (heightLeft >= 0) {
          position = heightLeft - pdfHeight;
          pdf.addPage();
          pdf.addImage(imgData, 'PNG', 0, position, pdfWidth, pdfHeight);
          heightLeft -= pdf.internal.pageSize.getHeight();
        }
      } else {
        pdf.addImage(imgData, 'PNG', 0, 0, pdfWidth, pdfHeight);
      }
      
      pdf.save(options.filename);
    } catch (error) {
      logger.error('PDF generation failed:', { error });
      throw new Error('Failed to generate PDF', { cause: error });
    }
  }

  /**
   * Generate prescription PDF with professional formatting
   */
  static async generatePrescriptionPDF(data: PrescriptionData): Promise<void> {
    const { jsPDF } = await loadPdfDeps();

    const pdf = new jsPDF();
    const pageWidth = pdf.internal.pageSize.getWidth();
    let yPosition = 20;
    
    // Header with branding
    pdf.setFillColor(102, 126, 234); // Primary color
    pdf.rect(0, 0, pageWidth, 35, 'F');
    
    pdf.setTextColor(255, 255, 255);
    pdf.setFontSize(24);
    pdf.text('AushadhiAI', pageWidth / 2, 18, { align: 'center' });
    
    pdf.setFontSize(12);
    pdf.text('Digital Prescription', pageWidth / 2, 28, { align: 'center' });
    
    // Reset text color
    pdf.setTextColor(0, 0, 0);
    yPosition = 50;
    
    // Prescription ID and Date
    pdf.setFontSize(10);
    pdf.setFont('helvetica', 'bold');
    pdf.text(`Prescription ID: ${data.id}`, 20, yPosition);
    pdf.text(`Date: ${new Date(data.date).toLocaleDateString()}`, pageWidth - 60, yPosition);
    yPosition += 10;
    
    // Patient Information Box
    pdf.setDrawColor(200, 200, 200);
    pdf.setFillColor(245, 245, 245);
    pdf.roundedRect(15, yPosition, pageWidth - 30, 25, 3, 3, 'FD');
    
    yPosition += 8;
    pdf.setFont('helvetica', 'bold');
    pdf.text('Patient Information', 20, yPosition);
    yPosition += 7;
    
    pdf.setFont('helvetica', 'normal');
    pdf.text(`Name: ${data.patientName}`, 20, yPosition);
    if (data.patientAge) {
      pdf.text(`Age: ${data.patientAge} years`, 120, yPosition);
    }
    yPosition += 20;
    
    // Medicines Header
    pdf.setFont('helvetica', 'bold');
    pdf.setFontSize(14);
    pdf.text('Prescribed Medicines', 20, yPosition);
    yPosition += 8;
    
    // Table header
    pdf.setFontSize(10);
    pdf.setFillColor(102, 126, 234);
    pdf.setTextColor(255, 255, 255);
    pdf.rect(15, yPosition - 5, pageWidth - 30, 8, 'F');
    
    pdf.text('#', 20, yPosition);
    pdf.text('Medicine', 30, yPosition);
    pdf.text('Dosage', 90, yPosition);
    pdf.text('Frequency', 125, yPosition);
    pdf.text('Duration', 165, yPosition);
    
    pdf.setTextColor(0, 0, 0);
    yPosition += 10;
    
    // Medicines list
    data.medicines.forEach((med, idx) => {
      pdf.setFont('helvetica', 'normal');
      pdf.text(`${idx + 1}`, 20, yPosition);
      pdf.text(med.name, 30, yPosition);
      pdf.text(med.dosage, 90, yPosition);
      pdf.text(med.frequency, 125, yPosition);
      pdf.text(med.duration, 165, yPosition);
      
      yPosition += 5;
      
      if (med.instructions) {
        pdf.setFontSize(8);
        pdf.setTextColor(100, 100, 100);
        pdf.text(`    Instructions: ${med.instructions}`, 30, yPosition);
        pdf.setFontSize(10);
        pdf.setTextColor(0, 0, 0);
        yPosition += 5;
      }
      
      yPosition += 5;
      
      // Add new page if needed
      if (yPosition > 250) {
        pdf.addPage();
        yPosition = 20;
      }
    });
    
    // Notes section
    if (data.notes) {
      yPosition += 10;
      pdf.setFont('helvetica', 'bold');
      pdf.text('Additional Notes:', 20, yPosition);
      yPosition += 7;
      
      pdf.setFont('helvetica', 'normal');
      pdf.setFontSize(9);
      const splitNotes = pdf.splitTextToSize(data.notes, pageWidth - 40);
      pdf.text(splitNotes, 20, yPosition);
      yPosition += splitNotes.length * 5;
    }
    
    // Doctor signature (if provided)
    if (data.doctorName) {
      yPosition += 20;
      if (yPosition > 250) {
        pdf.addPage();
        yPosition = 20;
      }
      
      pdf.setFont('helvetica', 'normal');
      pdf.text('_______________________', pageWidth - 70, yPosition);
      yPosition += 7;
      pdf.setFont('helvetica', 'bold');
      pdf.text(data.doctorName, pageWidth - 70, yPosition);
      yPosition += 4;
      pdf.setFont('helvetica', 'normal');
      pdf.setFontSize(8);
      pdf.text('Prescribing Doctor', pageWidth - 70, yPosition);
    }
    
    // Footer
    const footerY = pdf.internal.pageSize.getHeight() - 15;
    pdf.setDrawColor(200, 200, 200);
    pdf.line(20, footerY - 5, pageWidth - 20, footerY - 5);
    
    pdf.setFontSize(8);
    pdf.setTextColor(100, 100, 100);
    pdf.text('Generated by AushadhiAI', pageWidth / 2, footerY, { align: 'center' });
    pdf.text(`Generated on: ${new Date().toLocaleString()}`, pageWidth / 2, footerY + 4, { align: 'center' });
    pdf.text('This is a digital prescription. Please consult your healthcare provider.', pageWidth / 2, footerY + 8, { align: 'center' });
    
    // Save PDF
    const filename = `prescription-${data.patientName.replace(/\s+/g, '-')}-${Date.now()}.pdf`;
    pdf.save(filename);
  }

  /**
   * Generate medicine comparison PDF
   */
  static async generateComparisonPDF(medicines: Medicine[]): Promise<void> {
    const { jsPDF } = await loadPdfDeps();

    const pdf = new jsPDF('l', 'mm', 'a4'); // Landscape orientation
    const pageWidth = pdf.internal.pageSize.getWidth();
    let yPosition = 20;
    
    // Header
    pdf.setFillColor(102, 126, 234);
    pdf.rect(0, 0, pageWidth, 30, 'F');
    
    pdf.setTextColor(255, 255, 255);
    pdf.setFontSize(20);
    pdf.text('Medicine Comparison', pageWidth / 2, 15, { align: 'center' });
    
    pdf.setFontSize(10);
    pdf.text(`Comparing ${medicines.length} medicines`, pageWidth / 2, 23, { align: 'center' });
    
    pdf.setTextColor(0, 0, 0);
    yPosition = 45;
    
    // Table headers
    pdf.setFontSize(10);
    pdf.setFont('helvetica', 'bold');
    pdf.setFillColor(102, 126, 234);
    pdf.setTextColor(255, 255, 255);
    pdf.rect(10, yPosition - 5, pageWidth - 20, 8, 'F');
    
    const colWidths = [15, 50, 35, 70, 70, 30];
    let xPosition = 15;
    
    ['#', 'Medicine', 'Dosage', 'Uses', 'Side Effects', 'Price'].forEach((header, idx) => {
      pdf.text(header, xPosition, yPosition);
      xPosition += colWidths[idx] ?? 0;
    });
    
    pdf.setTextColor(0, 0, 0);
    yPosition += 10;
    
    // Table rows
    medicines.forEach((med, idx) => {
      pdf.setFont('helvetica', 'normal');
      xPosition = 15;
      
      pdf.text(`${idx + 1}`, xPosition, yPosition);
      xPosition += colWidths[0] ?? 0;
      
      pdf.text(med.name.substring(0, 25), xPosition, yPosition);
      xPosition += colWidths[1] ?? 0;
      
      pdf.text(med.dosage || '-', xPosition, yPosition);
      xPosition += colWidths[2] ?? 0;
      
      const uses = pdf.splitTextToSize(med.uses, (colWidths[3] ?? 70) - 5);
      pdf.text(uses[0] || '-', xPosition, yPosition);
      xPosition += colWidths[3] ?? 0;
      
      const sideEffects = pdf.splitTextToSize(med.sideEffects, (colWidths[4] ?? 70) - 5);
      pdf.text(sideEffects[0] || '-', xPosition, yPosition);
      xPosition += colWidths[4] ?? 0;
      
      pdf.text(med.price ? `₹${med.price}` : '-', xPosition, yPosition);
      
      yPosition += 10;
      
      // Add new page if needed
      if (yPosition > 180) {
        pdf.addPage();
        yPosition = 20;
      }
    });
    
    // Footer
    const footerY = pdf.internal.pageSize.getHeight() - 10;
    pdf.setFontSize(8);
    pdf.setTextColor(100, 100, 100);
    pdf.text('Generated by AushadhiAI', pageWidth / 2, footerY, { align: 'center' });
    pdf.text(new Date().toLocaleString(), pageWidth / 2, footerY + 4, { align: 'center' });
    
    // Save
    pdf.save(`medicine-comparison-${Date.now()}.pdf`);
  }

  /**
   * Generate analytics report PDF
   */
  static async generateAnalyticsReportPDF(data: {
    title: string;
    period: string;
    metrics: Array<{ label: string; value: string | number }>;
    charts?: string[]; // Base64 encoded chart images
  }): Promise<void> {
    const { jsPDF } = await loadPdfDeps();

    const pdf = new jsPDF();
    const pageWidth = pdf.internal.pageSize.getWidth();
    let yPosition = 20;
    
    // Header
    pdf.setFontSize(18);
    pdf.setFont('helvetica', 'bold');
    pdf.text(data.title, pageWidth / 2, yPosition, { align: 'center' });
    
    yPosition += 10;
    pdf.setFontSize(12);
    pdf.setFont('helvetica', 'normal');
    pdf.text(data.period, pageWidth / 2, yPosition, { align: 'center' });
    
    yPosition += 20;
    
    // Metrics
    pdf.setFontSize(14);
    pdf.setFont('helvetica', 'bold');
    pdf.text('Key Metrics', 20, yPosition);
    yPosition += 10;
    
    data.metrics.forEach(metric => {
      pdf.setFontSize(10);
      pdf.setFont('helvetica', 'normal');
      pdf.text(`${metric.label}:`, 20, yPosition);
      pdf.setFont('helvetica', 'bold');
      pdf.text(String(metric.value), 100, yPosition);
      yPosition += 7;
    });
    
    // Charts (if provided)
    if (data.charts && data.charts.length > 0) {
      yPosition += 10;
      data.charts.forEach(chartImage => {
        if (yPosition > 200) {
          pdf.addPage();
          yPosition = 20;
        }
        
        pdf.addImage(chartImage, 'PNG', 20, yPosition, pageWidth - 40, 80);
        yPosition += 90;
      });
    }
    
    // Footer
    const footerY = pdf.internal.pageSize.getHeight() - 10;
    pdf.setFontSize(8);
    pdf.text('AushadhiAI Analytics Report', pageWidth / 2, footerY, { align: 'center' });
    
    pdf.save(`analytics-report-${Date.now()}.pdf`);
  }
}

export default PDFService;
