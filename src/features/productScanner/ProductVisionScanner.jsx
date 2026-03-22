import React, { useState } from 'react';
import { analyzeProductVision } from '../ai/VisionModel.js';
import { UploadButton } from '../../ui/index.js';
import { fileToDataUrl } from '../../utils/imageUtils.js';

export default function ProductVisionScanner({ onResult }) {
  const [status, setStatus] = useState('');

  async function handleImage(file) {
    if (!file) {
      return;
    }

    try {
      const imageDataUrl = await fileToDataUrl(file);
      const result = await analyzeProductVision({
        imageDataUrl,
        textHint: file.name,
        labels: [file.name],
      });

      setStatus(result.match ? 'Product identified from image cues.' : 'Vision scan needs manual review.');
      onResult?.({ ...result, previewUrl: imageDataUrl });
    } catch (error) {
      setStatus(error?.message || 'Vision scan failed. Try another image.');
    }
  }

  return (
    <div style={{ display: 'grid', gap: 14 }}>
      <UploadButton accept="image/*" onSelect={handleImage}>
        Upload product image
      </UploadButton>
      {status ? <p style={{ margin: 0, color: 'var(--text-secondary, #597088)' }}>{status}</p> : null}
    </div>
  );
}
