import fs from 'fs';
import path from 'path';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

const mockData = JSON.parse(
  fs.readFileSync(path.resolve(__dirname, 'src/shared/data/mockMedicines.json'), 'utf-8')
);

// https://vite.dev/config/
export default defineConfig({
  resolve: {
    alias: {
      'better-sqlite3': path.resolve(__dirname, 'src/shims/better-sqlite3.ts'),
      '@': path.resolve(__dirname, 'src'),
      '@components': path.resolve(__dirname, 'src/shared'),
      '@features': path.resolve(__dirname, 'src/features'),
      '@utils': path.resolve(__dirname, 'src/features/utils'),
      '@hooks': path.resolve(__dirname, 'src/features'),
      '@types': path.resolve(__dirname, 'src/types'),
      '@auth': path.resolve(__dirname, 'src/features/auth'),
      '@api': path.resolve(__dirname, 'src/features/api.ts'),
    },
  },
  server: {
    proxy: {
      '/api/openai-proxy': {
        target: process.env['OPENAI_PROXY_SERVER_URL'] || 'http://localhost:3001',
        changeOrigin: true,
      },
      '/api/passkeys': {
        target: process.env['PASSKEY_SERVER_URL'] || 'http://localhost:8787',
        changeOrigin: true,
      },
    },
  },
  plugins: [
    react(),
    {
      name: 'mock-api',
      configureServer(server) {
        server.middlewares.use((req, res, next) => {
          if (!req.url) {
            return next();
          }

          const url = new URL(req.url, 'http://localhost');
          
          // Handle single medicine details endpoint: /api/medicines/:id
          const medicineDetailMatch = url.pathname.match(/^\/api\/medicines\/(\d+)$/);
          if (medicineDetailMatch) {
            const medicineId = parseInt(medicineDetailMatch[1], 10);
            const medicine = mockData.find((item: Record<string, unknown>) => item.id === medicineId);
            
            if (medicine) {
              res.setHeader('Content-Type', 'application/json');
              res.end(JSON.stringify(medicine));
            } else {
              res.writeHead(404);
              res.end(JSON.stringify({ error: 'Medicine not found' }));
            }
            return;
          }

          // Handle reviews endpoint: /api/medicines/:id/reviews
          const reviewsMatch = url.pathname.match(/^\/api\/medicines\/(\d+)\/reviews$/);
          if (reviewsMatch) {
            const medicineId = parseInt(reviewsMatch[1], 10);
            // Generate mock reviews based on medicine ID
            const reviewCount = medicineId % 5; // 0-4 reviews per medicine
            const reviews = [];
            const reviewTitles = [
              'Very effective',
              'Good results',
              'Works well',
              'Highly recommended',
              'Excellent medicine'
            ];
            const reviewContents = [
              'This medicine worked great for me and had minimal side effects.',
              'I felt the effects within a few hours. Highly satisfied.',
              'Good quality and effective. Will buy again.',
              'Excellent product. Better than expected.',
              'Very satisfied with the results. Recommended!'
            ];
            const authors = ['John', 'Sarah', 'Mike', 'Emma', 'David'];
            
            for (let i = 0; i < reviewCount; i++) {
              reviews.push({
                id: `review_${medicineId}_${i}`,
                medicineId,
                rating: 4 + (i % 2),
                title: reviewTitles[i],
                content: reviewContents[i],
                author: authors[i],
                helpfulCount: Math.floor(Math.random() * 50),
                unhelpfulCount: Math.floor(Math.random() * 10),
                createdAt: Date.now() - (i * 7 * 24 * 60 * 60 * 1000)
              });
            }
            
            res.setHeader('Content-Type', 'application/json');
            res.end(JSON.stringify(reviews));
            return;
          }

          // Original medicines list endpoint
          if (url.pathname !== '/api/medicines') {
            return next();
          }

          const query = url.searchParams.get('query')?.trim().toLowerCase() ?? '';
          const page = Math.max(1, Number(url.searchParams.get('page') ?? '1'));
          const pageSize = Math.max(1, Number(url.searchParams.get('pageSize') ?? '10'));
          const sortBy = url.searchParams.get('sortBy') ?? 'name';
          const sortOrder = url.searchParams.get('sortOrder') ?? 'asc';
          
          // Get filter parameters
          const segments = url.searchParams.getAll('segment');
          const categories = url.searchParams.getAll('category');
          const manufacturers = url.searchParams.getAll('manufacturer');
          const trending = url.searchParams.get('trending');

          // Type-safe filtering
          const filtered = mockData
            .filter((item: Record<string, unknown>) => {
              // Text search
              if (query) {
                const nameMatch = typeof item.name === 'string' 
                  ? item.name.toLowerCase().includes(query)
                  : false;
                const dosageMatch = typeof item.dosage === 'string'
                  ? item.dosage.toLowerCase().includes(query)
                  : false;
                if (!nameMatch && !dosageMatch) {
                  return false;
                }
              }
              
              // Segment filter
              if (segments.length > 0) {
                const itemSegment = typeof item.segment === 'string' ? item.segment : '';
                if (!segments.includes(itemSegment)) {
                  return false;
                }
              }
              
              // Category filter
              if (categories.length > 0) {
                const itemCategory = typeof item.category === 'string' ? item.category : '';
                if (!categories.includes(itemCategory)) {
                  return false;
                }
              }
              
              // Manufacturer filter
              if (manufacturers.length > 0) {
                const itemManufacturer = typeof item.manufacturer === 'string' ? item.manufacturer : '';
                if (!manufacturers.includes(itemManufacturer)) {
                  return false;
                }
              }
              
              // Trending filter
              if (trending === 'true') {
                if (item.isTrending !== true) {
                  return false;
                }
              }
              
              return true;
            })

          // Type-safe sort
          filtered.sort((a: Record<string, unknown>, b: Record<string, unknown>) => {
            const aVal = a[sortBy] ?? '';
            const bVal = b[sortBy] ?? '';
            const aStr = typeof aVal === 'string' ? aVal.toLowerCase() : String(aVal).toLowerCase();
            const bStr = typeof bVal === 'string' ? bVal.toLowerCase() : String(bVal).toLowerCase();
            const cmp = aStr > bStr ? 1 : aStr < bStr ? -1 : 0;
            return sortOrder === 'asc' ? cmp : -cmp;
          });

          const total = filtered.length;
          const totalPages = Math.max(1, Math.ceil(total / pageSize));
          const pageIndex = Math.min(page, totalPages) - 1;
          const paged = filtered.slice(pageIndex * pageSize, pageIndex * pageSize + pageSize);

          res.setHeader('Content-Type', 'application/json');
          res.end(
            JSON.stringify({
              items: paged,
              page,
              pageSize,
              total,
              totalPages,
              sortBy,
              sortOrder,
            })
          );
        });
      },
    },
  ],
  build: {
    target: 'esnext',
    minify: 'esbuild',
    cssMinify: 'esbuild',
    rollupOptions: {
      input: {
        main: path.resolve(__dirname, 'index.html'),
        sw: path.resolve(__dirname, 'src/service-worker.ts'),
      },
      output: {
        entryFileNames: (chunkInfo) => {
          return chunkInfo.name === 'sw' ? 'service-worker.js' : 'assets/[name]-[hash].js';
        },
        // Optimize chunk splitting
        manualChunks(id) {
          if (id.includes('node_modules')) {
            if (id.includes('react') || id.includes('react-dom') || id.includes('react-router') || id.includes('i18next')) {
              return 'vendor';
            }

            if (
              id.includes('node_modules/@firebase/auth') ||
              id.includes('node_modules/firebase/auth')
            ) {
              return 'vendor-firebase-auth';
            }

            if (
              id.includes('node_modules/@firebase/firestore') ||
              id.includes('node_modules/firebase/firestore')
            ) {
              return 'vendor-firebase-db';
            }

            if (
              id.includes('node_modules/@firebase/') ||
              id.includes('/firebase/') ||
              id.includes('node_modules/firebase')
            ) {
              return 'vendor-firebase-core';
            }

            if (
              id.includes('node_modules/openai') ||
              id.includes('node_modules/jspdf') ||
              id.includes('node_modules/html2canvas') ||
              id.includes('node_modules/html5-qrcode')
            ) {
              return 'vendor-heavy';
            }

            if (id.includes('node_modules/@simplewebauthn')) {
              return 'vendor-auth';
            }

            if (id.includes('node_modules/uuid') || id.includes('node_modules/dompurify')) {
              return 'vendor-utils';
            }

            return 'vendor-other';
          }
          if (id.includes('features/utils')) {
            return 'utils';
          }
        },
      },
    },
  },
});
