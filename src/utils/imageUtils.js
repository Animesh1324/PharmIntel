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

function loadImage(dataUrl) {
  return new Promise((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = () => reject(new Error('Unable to decode image.'));
    image.src = dataUrl;
  });
}
