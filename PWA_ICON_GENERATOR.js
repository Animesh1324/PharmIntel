// Quick script to generate PWA icons from command line
// Usage: Run this in browser DevTools console

const iconSizes = [
  { size: 192, filename: 'logo-192.png', name: '192x192 (Standard icon)' },
  { size: 512, filename: 'logo-512.png', name: '512x512 (Large icon)' },
  { size: 192, filename: 'logo-maskable.png', name: '192x192 (Maskable icon)' }
];

function generateIcon(size) {
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  
  const ctx = canvas.getContext('2d');
  
  // Clinical blue gradient background
  const gradient = ctx.createLinearGradient(0, 0, size, size);
  gradient.addColorStop(0, '#1e88e5');
  gradient.addColorStop(1, '#1565c0');
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, size, size);
  
  // White medicine cross/plus icon
  ctx.fillStyle = 'white';
  const crossSize = size * 0.4;
  const crossX = (size - crossSize) / 2;
  const crossY = (size - crossSize) / 2;
  const strokeWidth = size * 0.08;
  
  ctx.lineWidth = strokeWidth;
  ctx.lineCap = 'round';
  ctx.strokeStyle = 'white';
  
  // Horizontal line
  ctx.beginPath();
  ctx.moveTo(crossX, size / 2);
  ctx.lineTo(crossX + crossSize, size / 2);
  ctx.stroke();
  
  // Vertical line
  ctx.beginPath();
  ctx.moveTo(size / 2, crossY);
  ctx.lineTo(size / 2, crossY + crossSize);
  ctx.stroke();
  
  // Add "Rx" text
  ctx.font = `bold ${size * 0.12}px Arial`;
  ctx.fillStyle = 'rgba(255, 255, 255, 0.8)';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'bottom';
  ctx.fillText('Rx', size / 2, size - size * 0.05);
  
  return canvas;
}

function downloadIcon(size, filename) {
  const canvas = generateIcon(size);
  const link = document.createElement('a');
  link.href = canvas.toDataURL('image/png');
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

// Generate all icons
console.log('Generating PWA icons...');
iconSizes.forEach(({ size, filename, name }) => {
  console.log(`Generating ${name}: ${filename}`);
  downloadIcon(size, filename);
});
console.log('✓ All icons generated! Move them to the public/ folder');
