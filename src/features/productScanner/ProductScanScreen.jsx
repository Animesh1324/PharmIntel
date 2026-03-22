import React, { useState } from 'react';
import { GlassCard, ScannerFAB } from '../../ui/index.js';
import ProductBarcodeScanner from './ProductBarcodeScanner.jsx';
import ProductVisionScanner from './ProductVisionScanner.jsx';
import ProductDetailScreen from './ProductDetailScreen.jsx';
import colorSystem from '../../constants/colorSystem.js';
import typographySystem from '../../constants/typographySystem.js';

export default function ProductScanScreen() {
  const [scanResult, setScanResult] = useState(null);

  return (
    <div style={{ display: 'grid', gap: 24 }}>
      <section style={heroStyle}>
        <span style={heroEyebrowStyle}>Product Scan</span>
        <h1 style={heroTitleStyle}>Barcode and AI-vision scanning for medicine packs and pills.</h1>
        <p style={heroCopyStyle}>
          Identify products by barcode, packaging image, or pill branding cues, then compare price,
          safety context, and regulatory registration in one surface.
        </p>
      </section>

      <div style={gridStyle}>
        <GlassCard>
          <span style={heroEyebrowStyle}>Barcode</span>
          <ProductBarcodeScanner onResult={setScanResult} />
        </GlassCard>

        <GlassCard floating={true}>
          <span style={heroEyebrowStyle}>Vision AI</span>
          <ProductVisionScanner onResult={setScanResult} />
        </GlassCard>
      </div>

      <ProductDetailScreen result={scanResult} />
      <ScannerFAB label="Scan" onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })} />
    </div>
  );
}

const heroStyle = {
  display: 'grid',
  gap: 12,
  padding: 32,
  borderRadius: 32,
  background:
    'radial-gradient(circle at top left, rgba(255,125,92,0.16), transparent 30%), linear-gradient(180deg, rgba(255,255,255,0.95), rgba(236,245,252,0.9))',
  boxShadow: '0 28px 64px rgba(18,48,90,0.16)',
};

const heroEyebrowStyle = {
  display: 'inline-flex',
  alignSelf: 'flex-start',
  minHeight: 34,
  alignItems: 'center',
  padding: '0 12px',
  borderRadius: 999,
  background: 'rgba(255,125,92,0.12)',
  color: '#ff7d5c',
  fontSize: 12,
  fontWeight: 700,
  letterSpacing: '0.08em',
  textTransform: 'uppercase',
};

const heroTitleStyle = {
  margin: 0,
  color: 'var(--text-primary, #112033)',
  fontSize: typographySystem.scale.display,
  lineHeight: 0.98,
  letterSpacing: typographySystem.tracking.tight,
};

const heroCopyStyle = {
  margin: 0,
  maxWidth: 760,
  color: 'var(--text-secondary, #597088)',
  fontSize: typographySystem.scale.bodyLg,
  lineHeight: 1.75,
};

const gridStyle = {
  display: 'grid',
  gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))',
  gap: 20,
};
