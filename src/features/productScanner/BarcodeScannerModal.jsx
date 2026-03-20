import React, { useState, useEffect } from 'react';
import { X, Camera, Upload, Loader2, Check, AlertCircle, Scan } from 'lucide-react';
import { BarcodeService } from '../services/barcodeService';
import { logger } from '../../utils/logger';

const BarcodeScannerModal = ({ 
  isOpen, 
  onClose, 
  onScanSuccess,
  title = 'Scan Medicine Barcode'
}) => {
  const [scanning, setScanning] = useState(false);
  const [cameras, setCameras] = useState([]);
  const [selectedCamera, setSelectedCamera] = useState('');
  const [error, setError] = useState('');
  const [lastScan, setLastScan] = useState(null);
  const [scanMode, setScanMode] = useState('camera'); // 'camera' or 'file'

  useEffect(() => {
    if (isOpen) {
      initializeCameras();
    } else {
      stopScanning();
    }

    return () => {
      stopScanning();
    };
  }, [isOpen]);

  const initializeCameras = async () => {
    try {
      const available = await BarcodeService.isCameraAvailable();
      if (!available) {
        setError('No camera available on this device');
        return;
      }

      const cameraList = await BarcodeService.getCameras();
      setCameras(cameraList);
      
      if (cameraList.length > 0) {
        setSelectedCamera(cameraList[0].id);
      }
    } catch (err) {
      logger.error('Camera initialization failed:', err);
      setError('Failed to access camera. Please check permissions.');
    }
  };

  const startScanning = async () => {
    setError('');
    setScanning(true);

    try {
      await BarcodeService.startScanning(
        'barcode-scanner-view',
        handleScanSuccess,
        handleScanError,
        {
          fps: 10,
          qrbox: { width: 250, height: 250 },
          aspectRatio: 1.0
        }
      );
    } catch (err) {
      logger.error('Failed to start scanning:', err);
      setError('Failed to start scanner. Please try again.');
      setScanning(false);
    }
  };

  const startScanningWithCamera = async (cameraId) => {
    setError('');
    setScanning(true);

    try {
      await BarcodeService.startScanningWithCamera(
        'barcode-scanner-view',
        cameraId,
        handleScanSuccess,
        handleScanError,
        {
          fps: 10,
          qrbox: { width: 250, height: 250 }
        }
      );
    } catch (err) {
      logger.error('Failed to start scanning:', err);
      setError('Failed to start scanner. Please try again.');
      setScanning(false);
    }
  };

  const stopScanning = async () => {
    try {
      await BarcodeService.stopScanning();
      setScanning(false);
    } catch (err) {
      logger.error('Failed to stop scanning:', err);
    }
  };

  const handleScanSuccess = (result) => {
    logger.info('Scan successful:', result);
    setLastScan(result);
    
    // Stop scanning after successful scan
    stopScanning();
    
    // Call parent callback
    if (onScanSuccess) {
      onScanSuccess(result);
    }
  };

  const handleScanError = (err) => {
    // Suppress common scan errors (no barcode in frame)
    if (!err.includes('NotFoundException')) {
      logger.warn('Scan error:', err);
    }
  };

  const handleFileUpload = async (event) => {
    const file = event.target.files?.[0];
    if (!file) return;

    setError('');
    setScanning(true);

    try {
      const result = await BarcodeService.scanFromFile(file);
      handleScanSuccess(result);
    } catch (err) {
      logger.error('File scan failed:', err);
      setError('No barcode found in image. Please try another image.');
    } finally {
      setScanning(false);
    }
  };

  const handleCameraChange = async (cameraId) => {
    setSelectedCamera(cameraId);
    
    if (scanning) {
      await stopScanning();
      await startScanningWithCamera(cameraId);
    }
  };

  const handleClose = () => {
    stopScanning();
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4">
      <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b dark:border-gray-700">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-primary-100 dark:bg-primary-900 rounded-lg">
              <Scan className="h-6 w-6 text-primary-600 dark:text-primary-400" />
            </div>
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white">{title}</h2>
          </div>
          <button
            onClick={handleClose}
            className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors"
          >
            <X className="h-6 w-6 text-gray-600 dark:text-gray-400" />
          </button>
        </div>

        {/* Mode Selector */}
        <div className="flex gap-2 p-4 bg-gray-50 dark:bg-gray-900 border-b dark:border-gray-700">
          <button
            onClick={() => setScanMode('camera')}
            className={`flex-1 flex items-center justify-center gap-2 py-3 px-4 rounded-lg transition-colors ${
              scanMode === 'camera'
                ? 'bg-primary-600 text-white'
                : 'bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700'
            }`}
          >
            <Camera className="h-5 w-5" />
            <span className="font-medium">Camera</span>
          </button>
          <button
            onClick={() => setScanMode('file')}
            className={`flex-1 flex items-center justify-center gap-2 py-3 px-4 rounded-lg transition-colors ${
              scanMode === 'file'
                ? 'bg-primary-600 text-white'
                : 'bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700'
            }`}
          >
            <Upload className="h-5 w-5" />
            <span className="font-medium">Upload Image</span>
          </button>
        </div>

        {/* Content */}
        <div className="p-6">
          {scanMode === 'camera' ? (
            <>
              {/* Camera Selector */}
              {cameras.length > 1 && (
                <div className="mb-4">
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Select Camera
                  </label>
                  <select
                    value={selectedCamera}
                    onChange={(e) => handleCameraChange(e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                  >
                    {cameras.map((camera) => (
                      <option key={camera.id} value={camera.id}>
                        {camera.label}
                      </option>
                    ))}
                  </select>
                </div>
              )}

              {/* Scanner View */}
              <div className="relative bg-black rounded-lg overflow-hidden aspect-square mb-4">
                <div id="barcode-scanner-view" className="w-full h-full" />
                
                {!scanning && (
                  <div className="absolute inset-0 flex items-center justify-center bg-gray-900/50">
                    <button
                      onClick={selectedCamera ? () => startScanningWithCamera(selectedCamera) : startScanning}
                      disabled={cameras.length === 0}
                      className="flex items-center gap-2 px-6 py-3 bg-primary-600 hover:bg-primary-700 text-white rounded-lg font-medium transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      <Camera className="h-5 w-5" />
                      Start Scanner
                    </button>
                  </div>
                )}

                {scanning && (
                  <div className="absolute top-4 left-4 right-4 flex items-center justify-between">
                    <div className="flex items-center gap-2 px-3 py-2 bg-green-600 text-white rounded-lg text-sm">
                      <div className="w-2 h-2 bg-white rounded-full animate-pulse" />
                      Scanning...
                    </div>
                    <button
                      onClick={stopScanning}
                      className="px-3 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg text-sm transition-colors"
                    >
                      Stop
                    </button>
                  </div>
                )}
              </div>
            </>
          ) : (
            <>
              {/* File Upload */}
              <div className="mb-4">
                <label
                  htmlFor="barcode-file-upload"
                  className="flex flex-col items-center justify-center w-full h-64 border-2 border-dashed border-gray-300 dark:border-gray-600 rounded-lg cursor-pointer hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
                >
                  <div className="flex flex-col items-center justify-center pt-5 pb-6">
                    <Upload className="h-12 w-12 text-gray-400 mb-3" />
                    <p className="mb-2 text-sm text-gray-500 dark:text-gray-400">
                      <span className="font-semibold">Click to upload</span> or drag and drop
                    </p>
                    <p className="text-xs text-gray-500 dark:text-gray-400">
                      PNG, JPG or JPEG (MAX. 10MB)
                    </p>
                  </div>
                  <input
                    id="barcode-file-upload"
                    type="file"
                    className="hidden"
                    accept="image/*"
                    onChange={handleFileUpload}
                    disabled={scanning}
                  />
                </label>
              </div>

              {scanning && (
                <div className="flex items-center justify-center gap-2 text-primary-600 dark:text-primary-400">
                  <Loader2 className="h-5 w-5 animate-spin" />
                  <span>Scanning image...</span>
                </div>
              )}
            </>
          )}

          {/* Error Message */}
          {error && (
            <div className="flex items-start gap-2 p-4 bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-400 rounded-lg">
              <AlertCircle className="h-5 w-5 flex-shrink-0 mt-0.5" />
              <p className="text-sm">{error}</p>
            </div>
          )}

          {/* Success Message */}
          {lastScan && (
            <div className="flex items-start gap-2 p-4 bg-green-50 dark:bg-green-900/20 text-green-600 dark:text-green-400 rounded-lg">
              <Check className="h-5 w-5 flex-shrink-0 mt-0.5" />
              <div className="flex-1">
                <p className="text-sm font-medium">Barcode scanned successfully!</p>
                <p className="text-xs mt-1 opacity-80">Code: {lastScan.code}</p>
                <p className="text-xs opacity-80">Format: {lastScan.format}</p>
              </div>
            </div>
          )}

          {/* Instructions */}
          {!lastScan && !error && scanMode === 'camera' && (
            <div className="mt-4 p-4 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
              <h3 className="text-sm font-medium text-blue-900 dark:text-blue-300 mb-2">
                How to scan:
              </h3>
              <ul className="text-xs text-blue-700 dark:text-blue-400 space-y-1">
                <li>• Position the barcode within the scanning area</li>
                <li>• Hold your device steady</li>
                <li>• Ensure good lighting</li>
                <li>• The scan will complete automatically</li>
              </ul>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="flex items-center justify-end gap-3 p-6 border-t dark:border-gray-700 bg-gray-50 dark:bg-gray-900">
          <button
            onClick={handleClose}
            className="px-4 py-2 text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors"
          >
            Cancel
          </button>
          {lastScan && (
            <button
              onClick={() => {
                setLastScan(null);
                setScanMode('camera');
              }}
              className="px-4 py-2 bg-primary-600 hover:bg-primary-700 text-white rounded-lg transition-colors"
            >
              Scan Another
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

export default BarcodeScannerModal;
