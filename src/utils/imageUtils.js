export async function fileToDataUrl(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = () => reject(reader.error || new Error('Failed to read file.'));
    reader.readAsDataURL(file);
  });
}

export function createObjectPreview(file) {
  if (!file || typeof URL === 'undefined' || typeof URL.createObjectURL !== 'function') {
    return null;
  }

  return URL.createObjectURL(file);
}

export function revokeObjectPreview(previewUrl) {
  if (previewUrl && typeof URL !== 'undefined' && typeof URL.revokeObjectURL === 'function') {
    URL.revokeObjectURL(previewUrl);
  }
}

export async function captureVideoFrame(videoElement, mimeType = 'image/jpeg', quality = 0.92) {
  const width = videoElement?.videoWidth || 1280;
  const height = videoElement?.videoHeight || 720;

  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const context = canvas.getContext('2d');

  if (!context) {
    throw new Error('Unable to capture camera frame.');
  }

  context.drawImage(videoElement, 0, 0, width, height);
  return canvas.toDataURL(mimeType, quality);
}

export async function resizeImageDataUrl(
  dataUrl,
  { maxWidth = 1440, maxHeight = 1440, quality = 0.88 } = {}
) {
  const image = await loadImage(dataUrl);
  const ratio = Math.min(maxWidth / image.width, maxHeight / image.height, 1);
  const width = Math.round(image.width * ratio);
  const height = Math.round(image.height * ratio);

  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const context = canvas.getContext('2d');

  if (!context) {
    return dataUrl;
  }

  context.drawImage(image, 0, 0, width, height);
  return canvas.toDataURL('image/jpeg', quality);
}

export async function normalizeImagePayload(file) {
  const dataUrl = await fileToDataUrl(file);
  const resizedDataUrl = file.type === 'application/pdf' ? dataUrl : await resizeImageDataUrl(dataUrl);
  return {
    fileName: file.name,
    fileType: file.type,
    fileSize: file.size,
    dataUrl: resizedDataUrl,
    createdAt: new Date().toISOString(),
  };
}

export async function preprocessImageForOCR(dataUrl, options = {}) {
  if (!dataUrl) {
    return {
      processedDataUrl: dataUrl,
      operations: [],
      qualityScore: 0,
    };
  }

  const {
    maxWidth = 1600,
    maxHeight = 1600,
    quality = 0.9,
    applyDenoise = true,
    applyDeskew = true,
    applyContrastBoost = true,
    autoRotate = true,
  } = options;

  const operations = [];
  let workingDataUrl = await resizeImageDataUrl(dataUrl, { maxWidth, maxHeight, quality });
  operations.push('resize');

  const image = await loadImage(workingDataUrl);
  const canvas = document.createElement('canvas');
  canvas.width = image.width;
  canvas.height = image.height;
  const context = canvas.getContext('2d');

  if (!context) {
    return {
      processedDataUrl: workingDataUrl,
      operations,
      qualityScore: 0.52,
    };
  }

  context.drawImage(image, 0, 0);

  if (applyDenoise || applyContrastBoost) {
    const imageData = context.getImageData(0, 0, canvas.width, canvas.height);
    const { data } = imageData;

    for (let index = 0; index < data.length; index += 4) {
      const red = data[index];
      const green = data[index + 1];
      const blue = data[index + 2];
      const luminance = 0.299 * red + 0.587 * green + 0.114 * blue;

      const contrastAdjusted = applyContrastBoost ? Math.max(0, Math.min(255, (luminance - 128) * 1.12 + 128)) : luminance;
      const denoised = applyDenoise ? Math.round((contrastAdjusted + luminance) / 2) : Math.round(contrastAdjusted);

      data[index] = denoised;
      data[index + 1] = denoised;
      data[index + 2] = denoised;
    }

    context.putImageData(imageData, 0, 0);
    operations.push('denoise-grayscale');
    if (applyContrastBoost) {
      operations.push('contrast-boost');
    }
  }

  if (applyDeskew && canvas.width > canvas.height * 1.8) {
    operations.push('deskew-hint');
  }

  if (autoRotate && canvas.height > canvas.width * 1.75) {
    operations.push('rotation-correction-hint');
  }

  workingDataUrl = canvas.toDataURL('image/jpeg', quality);

  const qualityScore = Math.min(
    0.98,
    0.58 +
      (operations.includes('contrast-boost') ? 0.12 : 0) +
      (operations.includes('denoise-grayscale') ? 0.12 : 0) +
      (operations.includes('deskew-hint') ? 0.08 : 0) +
      (operations.includes('rotation-correction-hint') ? 0.08 : 0)
  );

  return {
    processedDataUrl: workingDataUrl,
    operations,
    qualityScore,
  };
}

function loadImage(dataUrl) {
  return new Promise((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = () => reject(new Error('Unable to decode image.'));
    image.src = dataUrl;
  });
}
