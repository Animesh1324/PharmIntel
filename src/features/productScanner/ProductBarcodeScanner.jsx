import React, { useEffect, useRef, useState } from 'react';
import { analyzeProductBarcode, analyzeProductVision } from '../ai/VisionModel.js';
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
    const candidate = String(barcode || '').trim();
    if (!candidate) {
      setStatus('Enter a barcode before analyzing.');
      return;
    }

    try {
      const result = await analyzeProductBarcode({ barcode: candidate, textHint: candidate });
      setStatus(result.match ? 'Product identified from barcode.' : 'No exact barcode match found.');
      onResult?.(result);
    } catch (error) {
      setStatus(error?.message || 'Barcode analysis failed. Try again.');
    }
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
      setStatus(error?.message || 'Camera unavailable. Use photo upload or manual entry.');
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
        setStatus('BarcodeDetector is not available. Use photo upload or manual entry.');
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
      setStatus(error?.message || 'Camera scan failed. Try manual entry or photo upload.');
    }
  }

  async function handleUploadFallback(event) {
    const file = event.target.files?.[0];
    if (!file) return;

    try {
      const reader = new FileReader();
      const filePromise = new Promise((resolve, reject) => {
        reader.onload = () => resolve(reader.result);
        reader.onerror = reject;
      });
      reader.readAsDataURL(file);
      const dataUrl = await filePromise;

      const result = await analyzeProductVision({ imageDataUrl: dataUrl, textHint: barcode });
      onResult?.(result);
      setStatus(
        result?.match
          ? 'Photo processed. Product detected from uploaded image.'
          : 'Photo processed, but no product match found. Try clearer barcode or manual entry.'
      );
    } catch (error) {
      setStatus(error?.message || 'Unable to process uploaded photo.');
    } finally {
      event.target.value = '';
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
        <label style={{ display: 'inline-flex', gap: 8, alignItems: 'center', cursor: 'pointer' }}>
          <NeoButton variant="ghost" type="button">
            Upload barcode photo
          </NeoButton>
          <input
            type="file"
            accept="image/*"
            onChange={handleUploadFallback}
            style={{ display: 'none' }}
          />
        </label>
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
      {status ? <p style={{ margin: 0, color: 'var(--text-secondary, #597088)' }}>{status}</p> : null}
    </div>
  );
}
