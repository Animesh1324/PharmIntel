import React, { useEffect, useRef, useState } from 'react';
import { analyzeProductBarcode } from '../ai/VisionModel.js';
import { captureVideoFrame } from '../../utils/imageUtils.js';
import { NeoButton, PremiumSearchBar } from '../../ui/index.js';

export default function ProductBarcodeScanner({ onResult }) {
  const videoRef = useRef(null);
  const streamRef = useRef(null);
  const [barcode, setBarcode] = useState('');
  const [status, setStatus] = useState('');
  const [cameraOpen, setCameraOpen] = useState(false);

  useEffect(() => {
    return () => {
      stopCamera();
    };
  }, []);

  async function handleScan() {
    const result = await analyzeProductBarcode({ barcode, textHint: barcode });
    setStatus(result.match ? 'Product identified from barcode.' : 'No exact barcode match found.');
    onResult?.(result);
  }

  async function startCamera() {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'environment' },
        audio: false,
      });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
      }
      setCameraOpen(true);
      setStatus('');
    } catch (error) {
      setStatus(error?.message || 'Unable to access scanner camera.');
    }
  }

  function stopCamera() {
    streamRef.current?.getTracks?.().forEach((track) => track.stop());
    streamRef.current = null;
    setCameraOpen(false);
  }

  async function detectFromCamera() {
    try {
      const detectorSupported = typeof window !== 'undefined' && 'BarcodeDetector' in window;
      if (!detectorSupported) {
        setStatus('BarcodeDetector is not available in this browser. Use manual entry instead.');
        return;
      }

      const frameDataUrl = await captureVideoFrame(videoRef.current);
      const image = new Image();
      image.src = frameDataUrl;
      await new Promise((resolve, reject) => {
        image.onload = resolve;
        image.onerror = reject;
      });

      const detector = new window.BarcodeDetector({
        formats: ['ean_13', 'ean_8', 'upc_a', 'upc_e', 'code_128'],
      });
      const detectedCodes = await detector.detect(image);
      const detectedValue = detectedCodes?.[0]?.rawValue;

      if (!detectedValue) {
        setStatus('No barcode found in the current frame.');
        return;
      }

      setBarcode(detectedValue);
      const result = await analyzeProductBarcode({ barcode: detectedValue, textHint: detectedValue });
      setStatus(result.match ? 'Product identified from live camera scan.' : 'Barcode detected, but no product match found.');
      onResult?.(result);
      stopCamera();
    } catch (error) {
      setStatus(error?.message || 'Camera scan failed. Try manual barcode entry.');
    }
  }

  return (
    <div style={{ display: 'grid', gap: 14 }}>
      <PremiumSearchBar
        placeholder="Enter or paste barcode / pack code"
        value={barcode}
        onChange={(event) => setBarcode(event.target.value)}
      />
      <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
        <NeoButton onClick={handleScan}>Analyze barcode</NeoButton>
        {cameraOpen ? (
          <>
            <NeoButton variant="secondary" onClick={detectFromCamera}>
              Detect from camera
            </NeoButton>
            <NeoButton variant="ghost" onClick={stopCamera}>
              Close camera
            </NeoButton>
          </>
        ) : (
          <NeoButton variant="secondary" onClick={startCamera}>
            Open barcode camera
          </NeoButton>
        )}
      </div>
      {cameraOpen ? (
        <video
          ref={videoRef}
          autoPlay={true}
          muted={true}
          playsInline={true}
          style={{
            width: '100%',
            minHeight: 240,
            borderRadius: 22,
            background: '#09131d',
            objectFit: 'cover',
          }}
        />
      ) : null}
      {status ? <p style={{ margin: 0, color: '#597088' }}>{status}</p> : null}
    </div>
  );
}
