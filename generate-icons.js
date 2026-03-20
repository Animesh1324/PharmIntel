// PWA Icon Generator - Creates PNG files for PWA manifest
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

function generateIconBuffer(size) {
  const svg = `<svg width="${size}" height="${size}" xmlns="http://www.w3.org/2000/svg">
    <!-- Gradient background -->
    <defs>
      <linearGradient id="gradient" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" style="stop-color:#1e88e5;stop-opacity:1" />
        <stop offset="100%" style="stop-color:#1565c0;stop-opacity:1" />
      </linearGradient>
    </defs>
    
    <!-- Background -->
    <rect width="${size}" height="${size}" fill="url(#gradient)"/>
    
    <!-- Medicine cross/plus icon -->
    <g transform="translate(${size/2}, ${size/2})">
      <!-- Horizontal line -->
      <line x1="${-size * 0.2}" y1="0" x2="${size * 0.2}" y2="0" 
            stroke="white" stroke-width="${size * 0.08}" stroke-linecap="round"/>
      <!-- Vertical line -->
      <line x1="0" y1="${-size * 0.2}" x2="0" y2="${size * 0.2}" 
            stroke="white" stroke-width="${size * 0.08}" stroke-linecap="round"/>
      <!-- Rx text -->
      <text x="0" y="${size * 0.35}" font-size="${size * 0.12}" font-weight="bold" 
            fill="white" text-anchor="middle" font-family="Arial">Rx</text>
    </g>
  </svg>`;
  
  return svg;
}

try {
  if (!fs.existsSync('./public')) {
    fs.mkdirSync('./public', { recursive: true });
  }
  
  console.log('Generating SVG icon templates...\n');
  
  const sizes = [
    { size: 192, filename: 'logo-192.png', name: '192x192 (Standard)' },
    { size: 512, filename: 'logo-512.png', name: '512x512 (Large)' },
    { size: 192, filename: 'logo-maskable.png', name: '192x192 (Maskable)' }
  ];
  
  sizes.forEach(({ size, filename, name }) => {
    const svg = generateIconBuffer(size);
    const svgFilename = filename.replace('.png', '.svg');
    const svgPath = path.join('./public', svgFilename);
    
    fs.writeFileSync(svgPath, svg);
    console.log(`✓ Created ${name}: public/${svgFilename}`);
  });
  
  console.log('\n✓ SVG icons created as templates.');
  console.log('To convert SVG to PNG, use one of these:');
  console.log('  1. Browser: Visit public/ICON_GENERATOR.html and download');
  console.log('  2. Online: https://convertio.co/svg-png/');
  console.log('  3. Command: ffmpeg -i public/logo-192.svg public/logo-192.png\n');
  
} catch (error) {
  console.error('Error:', error.message);
  process.exit(1);
}
