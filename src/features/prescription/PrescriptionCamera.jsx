import React, { useEffect, useRef, useState } from 'react';
import { captureVideoFrame } from '../../utils/imageUtils.js';
import { GlassCard, NeoButton } from '../../ui/index.js';
import colorSystem from '../../constants/colorSystem.js';

export default function PrescriptionCamera({ onCapture }) {
  const videoRef = useRef(null);
  const streamRef = useRef(null);
  const [isOpen, setIsOpen] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    return () => {
      stopCamera();
    };
  }, []);

  async function startCamera() {
    setError('');

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'environment' },
        audio: false,
      });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
      }
      setIsOpen(true);
    } catch (cameraError) {
      setError(cameraError?.message || 'Unable to access camera.');
    }
  }

  function stopCamera() {
    streamRef.current?.getTracks?.().forEach((track) => track.stop());
    streamRef.current = null;
    setIsOpen(false);
  }

  async function handleCapture() {
    try {
      const dataUrl = await captureVideoFrame(videoRef.current);
      onCapture?.(dataUrl);
      stopCamera();
    } catch (captureError) {
      setError(captureError?.message || 'Unable to capture prescription image.');
    }
  }

  return (
    <GlassCard floating={true}>
      <span style={eyebrowStyle}>Camera capture</span>
      <h3 style={titleStyle}>Capture prescription from camera</h3>
      <p style={copyStyle}>
        Use a flat, well-lit surface and keep the full prescription frame visible for better OCR quality.
      </p>

      {isOpen ? (
        <div style={{ display: 'grid', gap: 16 }}>
          <video
            ref={videoRef}
            autoPlay={true}
            muted={true}
            playsInline={true}
            style={{
              width: '100%',
              borderRadius: 24,
              background: '#09131d',
              minHeight: 260,
              objectFit: 'cover',
            }}
          />
          <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
            <NeoButton onClick={handleCapture}>Capture frame</NeoButton>
            <NeoButton variant="secondary" onClick={stopCamera}>
              Stop camera
            </NeoButton>
          </div>
        </div>
      ) : (
        <NeoButton onClick={startCamera}>Open prescription camera</NeoButton>
      )}

      {error ? <p style={{ ...copyStyle, color: colorSystem.semantic.warning }}>{error}</p> : null}
    </GlassCard>
  );
}

const eyebrowStyle = {
  display: 'inline-flex',
  alignSelf: 'flex-start',
  minHeight: 32,
  alignItems: 'center',
  padding: '0 12px',
  borderRadius: 999,
  background: 'rgba(36, 185, 159, 0.12)',
  color: colorSystem.brand.secondary,
  fontSize: 12,
  fontWeight: 700,
  letterSpacing: '0.08em',
  textTransform: 'uppercase',
};

const titleStyle = {
  margin: 0,
  color: colorSystem.light.textPrimary,
  fontSize: '1.25rem',
};

const copyStyle = {
  margin: 0,
  color: colorSystem.light.textSecondary,
  lineHeight: 1.7,
};
