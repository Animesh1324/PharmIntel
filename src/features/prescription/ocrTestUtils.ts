/**
 * OCR Service Test Utility
 * Use this to test prescription extraction with sample images
 */

import { logger } from '../../utils/logger';
import { extractPrescriptionData } from './ocrService';
import type { PrescriptionExtractionResult } from './types/ocrTypes';

/**
 * Test OCR service with a file
 */
export async function testOCRExtraction(file: File): Promise<void> {
  console.log('🔍 Starting prescription extraction...');
  console.log('📄 File:', file.name, `(${(file.size / 1024).toFixed(2)} KB)`);
  console.log('📝 Type:', file.type);
  console.log('⏱️  Starting at:', new Date().toISOString());

  try {
    const startTime = performance.now();
    
    const result = await extractPrescriptionData(file);
    
    const endTime = performance.now();
    const duration = ((endTime - startTime) / 1000).toFixed(2);

    console.log('\n✅ Extraction completed in', duration, 'seconds');
    console.log('\n📊 RESULTS:');
    console.log('═══════════════════════════════════════════════════════');
    console.log('Status:', result.status.toUpperCase());
    console.log('Confidence:', result.confidence.toUpperCase());
    console.log('Drugs Extracted:', result.extracted_drugs.length);
    
    if (result.unreadable_fields.length > 0) {
      console.log('⚠️  Unreadable Fields:', result.unreadable_fields.join(', '));
    }

    if (result.warnings.length > 0) {
      console.log('\n⚠️  WARNINGS:');
      result.warnings.forEach((warning, i) => {
        console.log(`  ${i + 1}. ${warning}`);
      });
    }

    console.log('\n💊 EXTRACTED DRUGS:');
    console.log('═══════════════════════════════════════════════════════');
    result.extracted_drugs.forEach((drug, index) => {
      console.log(`\n${index + 1}. ${drug.drug_name_as_written}`);
      console.log(`   Dose:       ${drug.dose}`);
      console.log(`   Frequency:  ${drug.frequency}`);
      console.log(`   Route:      ${drug.route}`);
      console.log(`   Duration:   ${drug.duration || 'Not specified'}`);
      console.log(`   Note:       ${drug.prescriber_note || 'None'}`);
      console.log(`   Confidence: ${drug.confidence}%`);
    });

    if (result.metadata.prescriber_name || result.metadata.rx_number) {
      console.log('\n📋 PRESCRIPTION METADATA:');
      console.log('═══════════════════════════════════════════════════════');
      if (result.metadata.prescriber_name) {
        console.log('Prescriber:', result.metadata.prescriber_name);
      }
      if (result.metadata.rx_number) {
        console.log('Rx Number:', result.metadata.rx_number);
      }
      if (result.metadata.date_written) {
        console.log('Date:', result.metadata.date_written);
      }
      if (result.metadata.patient_name) {
        console.log('Patient:', result.metadata.patient_name);
      }
      if (result.metadata.pharmacy_name) {
        console.log('Pharmacy:', result.metadata.pharmacy_name);
      }
    }

    if (result.raw_text) {
      console.log('\n📄 RAW TEXT EXTRACTED:');
      console.log('═══════════════════════════════════════════════════════');
      console.log(result.raw_text);
    }

    console.log('\n═══════════════════════════════════════════════════════');
    console.log('💾 Full result object:');
    console.log(JSON.stringify(result, null, 2));

  } catch (error) {
    console.error('\n❌ EXTRACTION FAILED:');
    console.error(error);
  }
}

/**
 * Generate mock prescription data for testing
 */
export function generateMockPrescription(): PrescriptionExtractionResult {
  return {
    status: 'success',
    confidence: 'high',
    unreadable_fields: [],
    extracted_drugs: [
      {
        drug_name_as_written: 'Metformin',
        matched_inn_name: 'metformin',
        matched_drug_id: 123,
        dose: '500mg',
        frequency: 'BID',
        route: 'oral',
        duration: '30 days',
        prescriber_note: 'Take with food',
        confidence: 95,
      },
      {
        drug_name_as_written: 'Lisinopril',
        matched_inn_name: 'lisinopril',
        matched_drug_id: 456,
        dose: '10mg',
        frequency: 'QD',
        route: 'oral',
        duration: '30 days',
        prescriber_note: 'Morning dose',
        confidence: 98,
      },
      {
        drug_name_as_written: 'Atorvastatin',
        matched_inn_name: 'atorvastatin',
        matched_drug_id: 789,
        dose: '20mg',
        frequency: 'QD',
        route: 'oral',
        duration: '30 days',
        prescriber_note: 'Take at bedtime',
        confidence: 92,
      },
    ],
    metadata: {
      prescriber_name: 'Dr. Sarah Johnson',
      rx_number: 'RX-2024-0001',
      date_written: '2024-03-20',
      patient_name: 'John Doe',
      pharmacy_name: 'City Pharmacy',
    },
    warnings: [],
    raw_text: 'Metformin 500mg BID - Take with food\nLisinopril 10mg QD - Morning dose\nAtorv astatin 20mg QD - Take at bedtime',
  };
}

/**
 * Create a test file from a data URL or blob
 */
export function createTestFile(dataUrl: string, filename: string = 'test-prescription.jpg'): File {
  // Convert data URL to blob
  const arr = dataUrl.split(',');
  const mimeMatch = arr[0]?.match(/:(.*?);/);
  const mime = mimeMatch?.[1] || 'image/jpeg';
  const base64 = arr[1];
  
  if (!base64) {
    throw new Error('Invalid data URL');
  }
  
  const bstr = atob(base64);
  let n = bstr.length;
  const u8arr = new Uint8Array(n);
  
  while (n--) {
    u8arr[n] = bstr.charCodeAt(n);
  }
  
  return new File([u8arr], filename, { type: mime });
}

/**
 * Print OCR service configuration
 */
export function printOCRConfig(): void {
  console.log('🔧 OCR SERVICE CONFIGURATION:');
  console.log('═══════════════════════════════════════════════════════');
  console.log('Model:        gpt-4o (OpenAI Vision)');
  console.log('Max Tokens:   2000');
  console.log('Temperature:  0.1 (deterministic)');
  console.log('Max File:     20MB');
  console.log('Formats:      JPEG, PNG, WEBP');
  console.log('API Key:     ', import.meta.env['VITE_OPENAI_API_KEY'] ? '✅ Set' : '❌ Missing');
  console.log('═══════════════════════════════════════════════════════');
}

/**
 * Example usage in browser console:
 * 
 * // 1. Check configuration
 * printOCRConfig()
 * 
 * // 2. Test with a file input
 * const fileInput = document.querySelector('input[type="file"]');
 * if (fileInput.files[0]) {
 *   await testOCRExtraction(fileInput.files[0]);
 * }
 * 
 * // 3. Test with mock data
 * const mockData = generateMockPrescription();
 * console.log(mockData);
 */
