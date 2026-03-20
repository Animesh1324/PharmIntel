/**
 * Barcode Service
 * Handles barcode/QR code scanning and medicine lookup
 */

import { Html5Qrcode } from 'html5-qrcode';
import type { MedicineMaster } from '../../db/models/MedicineMaster';
import { logger } from '../../utils/logger';

export interface ScanResult {
  code: string;
  format: string;
  timestamp: number;
}

export interface BarcodeScannerConfig {
  fps?: number;
  qrbox?: number | { width: number; height: number };
  aspectRatio?: number;
  disableFlip?: boolean;
  videoConstraints?: MediaTrackConstraints;
}

interface DecodedScanResult {
  result?: {
    format?: {
      formatName?: string;
    };
  };
}

export class BarcodeService {
  private static scanner: Html5Qrcode | null = null;
  private static isScanning = false;

  /**
   * Check if camera is available
   */
  static async isCameraAvailable(): Promise<boolean> {
    try {
      const devices = await Html5Qrcode.getCameras();
      return devices.length > 0;
    } catch (error) {
      logger.error('Camera check failed:', { error });
      return false;
    }
  }

  /**
   * Get available cameras
   */
  static async getCameras(): Promise<Array<{ id: string; label: string }>> {
    try {
      const devices = await Html5Qrcode.getCameras();
      return devices.map((device: { id: string; label: string }) => ({
        id: device.id,
        label: device.label || `Camera ${device.id}`
      }));
    } catch (error) {
      logger.error('Failed to get cameras:', { error });
      return [];
    }
  }

  /**
   * Start scanning
   */
  static async startScanning(
    elementId: string,
    onScanSuccess: (result: ScanResult) => void,
    onScanError?: (error: string) => void,
    config: BarcodeScannerConfig = {}
  ): Promise<void> {
    if (this.isScanning) {
      throw new Error('Scanner is already running');
    }

    try {
      // Initialize scanner
      this.scanner = new Html5Qrcode(elementId);
      
      const defaultConfig = {
        fps: 10,
        qrbox: 250,
        aspectRatio: 1.0,
        disableFlip: false,
        ...config
      };

      // Success callback
      const successCallback = (decodedText: string, decodedResult: DecodedScanResult) => {
        onScanSuccess({
          code: decodedText,
          format: decodedResult.result?.format?.formatName || 'UNKNOWN',
          timestamp: Date.now()
        });
      };

      // Error callback (optional, called frequently)
      const errorCallback = (errorMessage: string) => {
        // Only call onScanError for significant errors
        if (onScanError && !errorMessage.includes('No MultiFormat Readers')) {
          onScanError(errorMessage);
        }
      };

      // Start scanning with rear camera (preferred for mobile)
      await this.scanner.start(
        { facingMode: 'environment' },
        defaultConfig,
        successCallback,
        errorCallback
      );

      this.isScanning = true;
    } catch (error) {
      logger.error('Failed to start scanner:', { error });
      throw error;
    }
  }

  /**
   * Start scanning with specific camera
   */
  static async startScanningWithCamera(
    elementId: string,
    cameraId: string,
    onScanSuccess: (result: ScanResult) => void,
    onScanError?: (error: string) => void,
    config: BarcodeScannerConfig = {}
  ): Promise<void> {
    if (this.isScanning) {
      throw new Error('Scanner is already running');
    }

    try {
      this.scanner = new Html5Qrcode(elementId);
      
      const defaultConfig = {
        fps: 10,
        qrbox: 250,
        ...config
      };

      const successCallback = (decodedText: string, decodedResult: DecodedScanResult) => {
        onScanSuccess({
          code: decodedText,
          format: decodedResult.result?.format?.formatName || 'UNKNOWN',
          timestamp: Date.now()
        });
      };

      const errorCallback = (errorMessage: string) => {
        if (onScanError && !errorMessage.includes('No MultiFormat Readers')) {
          onScanError(errorMessage);
        }
      };

      await this.scanner.start(
        cameraId,
        defaultConfig,
        successCallback,
        errorCallback
      );

      this.isScanning = true;
    } catch (error) {
      logger.error('Failed to start scanner:', { error });
      throw error;
    }
  }

  /**
   * Stop scanning
   */
  static async stopScanning(): Promise<void> {
    if (!this.scanner || !this.isScanning) {
      return;
    }

    try {
      await this.scanner.stop();
      this.scanner.clear();
      this.isScanning = false;
      this.scanner = null;
    } catch (error) {
      logger.error('Failed to stop scanner:', { error });
      throw error;
    }
  }

  /**
   * Pause scanning (keep camera active)
   */
  static async pauseScanning(): Promise<void> {
    if (!this.scanner || !this.isScanning) {
      return;
    }

    try {
      await this.scanner.pause();
    } catch (error) {
      logger.error('Failed to pause scanner:', { error });
    }
  }

  /**
   * Resume scanning
   */
  static async resumeScanning(): Promise<void> {
    if (!this.scanner) {
      return;
    }

    try {
      await this.scanner.resume();
    } catch (error) {
      logger.error('Failed to resume scanner:', { error });
    }
  }

  /**
   * Scan from image file
   */
  static async scanFromFile(file: File): Promise<ScanResult> {
    const tempElementId = `temp-scanner-${Date.now()}`;
    const tempElement = document.createElement('div');
    tempElement.id = tempElementId;
    tempElement.style.position = 'fixed';
    tempElement.style.left = '-9999px';
    tempElement.style.top = '-9999px';
    tempElement.style.width = '1px';
    tempElement.style.height = '1px';
    document.body.appendChild(tempElement);

    let html5QrCode: Html5Qrcode | null = null;

    try {
      html5QrCode = new Html5Qrcode(tempElementId);
      const decodedText = await html5QrCode.scanFile(file, true);
      html5QrCode.clear();
      
      return {
        code: decodedText,
        format: 'UNKNOWN',
        timestamp: Date.now()
      };
    } catch (error) {
      logger.error('File scan failed:', { error });
      throw new Error('Failed to scan barcode from image', { cause: error });
    } finally {
      try {
        if (html5QrCode) {
          html5QrCode.clear();
        }
      } catch {
        // no-op cleanup
      }
      tempElement.remove();
    }
  }

  /**
   * Get scanner state
   */
  static getState(): { isScanning: boolean; hasScanner: boolean } {
    return {
      isScanning: this.isScanning,
      hasScanner: this.scanner !== null
    };
  }

  /**
   * Lookup medicine by barcode
   * Connects to the medicine database to find medicine by barcode/ID
   */
  static async lookupMedicine(barcode: string): Promise<MedicineMaster | null> {
    try {
      // Import database service
      const { DatabaseService } = await import('../../db/service');
      const dbService = new DatabaseService();
      await dbService.initialize();
      
      // Try to find medicine by ID (barcode often maps to medicine ID)
      let medicine = dbService.medicine.getByID(barcode);
      
      // If not found by ID, try searching by generic or brand name
      if (!medicine) {
        const searchResults = dbService.medicine.searchByGenericName(barcode);
        if (searchResults.length > 0) {
          medicine = searchResults[0];
        }
      }
      
      // If still not found, try brand name search
      if (!medicine) {
        const brandResults = dbService.medicine.searchByBrandName(barcode);
        if (brandResults.length > 0) {
          medicine = brandResults[0];
        }
      }
      
      if (medicine) {
        logger.info('Medicine found:', {
          genericName: medicine.genericName,
          brandNames: medicine.brandNames,
          id: (medicine as { medicineId?: string | number }).medicineId,
        });
        return medicine;
      }
      
      logger.info('No medicine found for barcode:', { barcode });
      return null;
    } catch (error) {
      logger.error('Medicine lookup failed:', { error, barcode });
      throw error;
    }
  }

  /**
   * Validate barcode format
   */
  static validateBarcodeFormat(code: string, expectedFormat?: string): boolean {
    if (!code || code.trim().length === 0) {
      return false;
    }

    // Basic validation based on common formats
    if (expectedFormat) {
      switch (expectedFormat.toUpperCase()) {
        case 'EAN-13':
          return /^\d{13}$/.test(code);
        case 'EAN-8':
          return /^\d{8}$/.test(code);
        case 'UPC-A':
          return /^\d{12}$/.test(code);
        case 'CODE-128':
          return code.length >= 1 && code.length <= 255;
        case 'QR_CODE':
          return true; // QR codes can contain any data
        default:
          return true;
      }
    }

    return true;
  }

  /**
   * Parse medicine information from barcode
   * Some barcodes contain encoded information about the product
   */
  static parseBarcode(code: string): {
    code: string;
    productCode?: string;
    batchNumber?: string;
    expiryDate?: string;
  } {
    // Basic parsing - can be extended based on your barcode format
    return {
      code,
      // Add parsing logic here if your barcodes contain structured data
    };
  }
}

export default BarcodeService;
