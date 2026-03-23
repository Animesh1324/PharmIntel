
import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { GlassCard, ScannerFAB } from '../../ui/index.js';
import ProductBarcodeScanner from './ProductBarcodeScanner.jsx';
import ProductVisionScanner from './ProductVisionScanner.jsx';
import ProductDetailScreen from './ProductDetailScreen.jsx';
import styles from './ProductScanScreen.module.css';


// Universal wrapper and layout fix
const ProductScanScreen = () => {
  const navigate = useNavigate();
  const [scanResult, setScanResult] = useState(null);

  return (
    <div className="max-w-6xl mx-auto px-4 md:px-6 lg:px-8 mt-10 pb-20">
      <div className="flex flex-col items-center justify-center mb-8">
        <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100 mb-4">Product Scanner</h1>
        <div className="w-full md:w-[48%] mx-auto">
          <GlassCard>
            <span className={styles['heroEyebrow']}>Vision AI</span>
            <ProductVisionScanner onResult={setScanResult} />
          </GlassCard>
        </div>
      </div>
      <div className="w-full md:w-[48%] mx-auto">
        <ProductDetailScreen result={scanResult} />
        {scanResult && scanResult.text && (
          <div className="flex justify-center mt-6">
            <button
              className="rounded-xl bg-primary-600 text-white px-6 py-3 font-semibold shadow-md hover:bg-primary-700 transition-colors"
              style={{ minWidth: 280, fontSize: '1.1rem' }}
              onClick={() => navigate('/prescription-ai', { state: { ocrText: scanResult.text } })}
            >
              Analyze This Prescription With Prescription AI
            </button>
          </div>
        )}
      </div>
      <ScannerFAB label="Scan" onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })} />
    </div>
  );
};

export default ProductScanScreen;
