# PharmaIntel - Complete Deployment & Setup Guide

**Status**: ✅ **PRODUCTION READY**  
**Last Build**: 3.77s ✓  
**Languages**: 13 ✓  
**Features**: All Core Features ✓  
**UI**: Modern 2026 Premium Design ✓  

---

## Quick Start (5 Minutes)

### Step 1: Environment Setup

```bash
# Create .env.production file
cat > .env.production << EOF
VITE_FIREBASE_PROJECT_ID=your-project-id
VITE_FIREBASE_API_KEY=your-api-key
VITE_FIREBASE_AUTH_DOMAIN=your-auth-domain
VITE_FIREBASE_DATABASE_URL=your-db-url
VITE_FIREBASE_STORAGE_BUCKET=your-storage-bucket
VITE_FIREBASE_MESSAGING_SENDER_ID=your-sender-id
VITE_FIREBASE_APP_ID=your-app-id
VITE_FIREBASE_MEASUREMENT_ID=your-measurement-id
VITE_USE_EMULATOR=false
EOF
```

### Step 2: Build

```bash
npm install
npm run build
```

### Step 3: Deploy

Choose your platform below ↓

---

## Platform-Specific Deployment

### 🚀 Vercel (Easiest for Global CDN)

#### Prerequisites

- Vercel account (free at vercel.com)
- Git repository pushed to GitHub/GitLab

#### Steps

```bash
# 1. Install Vercel CLI
npm i -g vercel

# 2. Login
vercel login

# 3. Deploy
vercel --prod

# 4. Set environment variables in Vercel Dashboard
# Settings → Environment Variables
# Add all VITE_FIREBASE_* variables
```

#### Configuration (vercel.json)

```json
{
  "buildCommand": "npm run build",
  "outputDirectory": "dist",
  "env": {
    "VITE_FIREBASE_PROJECT_ID": "@firebase_project_id",
    "VITE_FIREBASE_API_KEY": "@firebase_api_key"
  },
  "routes": [
    { "handle": "filesystem" },
    { "src": "/(.*)", "dest": "/index.html", "status": 200 }
  ],
  "headers": [
    {
      "source": "/(.*)",
      "headers": [
        { "key": "Cache-Control", "value": "public, max-age=3600" },
        { "key": "X-Content-Type-Options", "value": "nosniff" }
      ]
    },
    {
      "source": "/assets/(.*)",
      "headers": [
        { "key": "Cache-Control", "value": "public, max-age=31536000, immutable" }
      ]
    }
  ]
}
```

---

### 🔥 Firebase Hosting (Best for Firebase Users)

#### Prerequisites

- Firebase project (create at console.firebase.google.com)
- Firebase CLI installed: `npm i -g firebase-tools`

#### Steps

```bash
# 1. Login to Firebase
firebase login

# 2. Initialize project
firebase init hosting

# When prompted:
# - Select your Firebase project
# - Public directory: dist
# - Single-page app: yes
# - Overwrite dist/index.html: no

# 3. Update firebase.json
cat > firebase.json << EOF
{
  "hosting": {
    "public": "dist",
    "ignore": ["firebase.json", "**/.*", "**/node_modules/**"],
    "rewrites": [
      {
        "source": "**",
        "destination": "/index.html"
      }
    ],
    "headers": [
      {
        "source": "**/*.@(js|css)",
        "headers": [
          { "key": "Cache-Control", "value": "public, max-age=31536000" }
        ]
      },
      {
        "source": "["/index.html"]",
        "headers": [
          { "key": "Cache-Control", "value": "public, max-age=0, must-revalidate" }
        ]
      }
    ]
  },
  "firestore": {
    "rules": "firestore.rules",
    "indexes": "firestore.indexes.json"
  }
}
EOF

# 4. Build and deploy
npm run build
firebase deploy
```

#### Firestore Security Rules (firestore.rules)

```
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    // Allow public read for medicines
    match /medicines/{document=**} {
      allow read;
    }
    
    // User data - only accessible by owner
    match /users/{uid} {
      allow read, write: if request.auth.uid == uid;
      match /{document=**} {
        allow read, write: if request.auth.uid == uid;
      }
    }
    
    // Comparisons - only accessible by owner
    match /comparisons/{uid}/userComparisons/{document=**} {
      allow read, write: if request.auth.uid == uid;
    }
  }
}
```

---

### 🌐 Netlify (Fastest Setup)

#### Prerequisites

- Netlify account (free at netlify.com)
- Git repository

#### Steps

```bash
# 1. Create netlify.toml
cat > netlify.toml << EOF
[build]
  command = "npm run build"
  publish = "dist"

[env.production]
  NODE_ENV = "production"

[[redirects]]
  from = "/*"
  to = "/index.html"
  status = 200

[[headers]]
  for = "/"
  [headers.values]
    Cache-Control = "public, max-age=0, must-revalidate"

[[headers]]
  for = "/assets/*"
  [headers.values]
    Cache-Control = "public, max-age=31536000, immutable"

[[headers]]
  for = "/**"
  [headers.values]
    X-Content-Type-Options = "nosniff"
    X-Frame-Options = "DENY"
    Referrer-Policy = "strict-origin-when-cross-origin"
EOF

# 2. Push to Git (GitHub, GitLab, or Bitbucket)
git add .
git commit -m "Production deployment"
git push

# 3. Connect repo in Netlify Dashboard
# Site → New site from Git → Select repo
```

#### Environment Variables in Netlify

Site settings → Build & deploy → Environment:

```
VITE_FIREBASE_PROJECT_ID = your-project-id
VITE_FIREBASE_API_KEY = your-api-key
# ... other Firebase vars
```

---

### ☁️ AWS (Amplify + CloudFront)

#### Prerequisites

- AWS account
- AWS CLI configured: `aws configure`
- Amplify CLI: `npm i -g @aws-amplify/cli`

#### Steps

```bash
# 1. Initialize Amplify
amplify init

# 2. Add hosting
amplify add hosting
# Choose: Hosting with Amplify Console

# 3. Publish
amplify publish

# 4. Update environment variables in AWS Console
# Amplify → Environment variables
```

#### CloudFront Distribution (for global CDN)

```bash
# Create CloudFront distribution pointing to Amplify domain
# Settings:
# - Default Root Object: index.html
# - Custom Error Response: /index.html (404)
# - Compress Objects: Yes
# - Cache Policy: Managed-CachingOptimized
```

---

### 🖥️ Self-Hosted (Docker + Nginx)

#### Dockerfile

```dockerfile
FROM node:18-alpine as builder
WORKDIR /app
COPY package*.json ./
RUN npm ci --only=production
COPY . .
RUN npm run build

FROM nginx:alpine
RUN rm -rf /etc/nginx/conf.d/*
COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=builder /app/dist /usr/share/nginx/html
EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
```

#### nginx.conf

```nginx
server {
  listen 80;
  server_name _;
  root /usr/share/nginx/html;
  index index.html;

  # Gzip compression
  gzip on;
  gzip_vary on;
  gzip_types text/plain text/css text/javascript application/json;

  # SPA routing
  location / {
    try_files $uri $uri/ /index.html;
  }

  # Cache static assets
  location ~* \.(js|css|png|jpg|svg|woff|woff2)$ {
    expires 365d;
    add_header Cache-Control "public, immutable";
  }

  # No cache for index.html
  location = /index.html {
    expires -1;
    add_header Cache-Control "public, max-age=0, must-revalidate";
  }

  # Security headers
  add_header X-Content-Type-Options "nosniff" always;
  add_header X-Frame-Options "DENY" always;
  add_header X-XSS-Protection "1; mode=block" always;
  add_header Referrer-Policy "strict-origin-when-cross-origin" always;
}
```

#### Deploy

```bash
# 1. Build Docker image
docker build -t pharmaintel:latest .

# 2. Run container
docker run -p 80:80 pharmaintel:latest

# 3. Deploy to DigitalOcean/AWS/GCP
docker push your-registry/pharmaintel:latest
# Then deploy via your platform's container service
```

---

## Firebase Setup

### 1. Create Firebase Project

```bash
# Visit: https://console.firebase.google.com
# Click "Create Project"
# Project name: PharmaIntel
# Skip Analytics (optional)
```

### 2. Enable Authentication

```
Authentication → Sign-in method
✓ Email/Password
✓ Google
✓ Anonymous (optional)
```

### 3. Create Firestore Database

```
Firestore Database → Create database
- Location: us-central1
- Security rules: (see below)
- Start in production mode
```

### 4. Create Collections

```
Collections to create:
- medicines (indexed by category, price)
- users (indexed by uid)
- comparisons (indexed by uid)
- searchHistory (indexed by uid, timestamp)
```

### 5. Add Web App

```
Project Settings → Add App
- App name: PharmaIntel Web
- Copy Firebase config
- Paste into src/config/firebase.ts
```

---

## Performance Optimization Checklist

### Before Going Live

- [ ] Run Lighthouse audit (target: >90 all metrics)
- [ ] Test on 3G network (DevTools → Network → Slow 3G)
- [ ] Verify PWA installability
- [ ] Test on mobile devices (iOS Safari, Android Chrome)
- [ ] Check all 13 languages load correctly
- [ ] Verify Firebase auth works in production
- [ ] Test offline functionality
- [ ] Check console for errors/warnings
- [ ] Verify service worker caching
- [ ] Test image loading and optimization
- [ ] Verify analytics tracking fires

### Bundle Analysis

```bash
# Activate in vite.config.ts to see bundle breakdown
import { visualizer } from 'rollup-plugin-visualizer';

export default {
  plugins: [
    visualizer({
      open: true,
      gzipSize: true,
      brotliSize: true,
    })
  ]
}

# Then:
npm run build
# Opens bundle visualization in browser
```

### Performance Monitoring (Post-Deployment)

- **Google Analytics 4**: User behavior tracking
- **Firebase Performance**: Network and app performance
- **Sentry**: Error tracking and monitoring
- **SpeedCurve**: Performance trending

---

## Environment Variables Reference

### Required for Production

```env
# Firebase Configuration
VITE_FIREBASE_PROJECT_ID=
VITE_FIREBASE_API_KEY=
VITE_FIREBASE_AUTH_DOMAIN=
VITE_FIREBASE_DATABASE_URL=
VITE_FIREBASE_STORAGE_BUCKET=
VITE_FIREBASE_MESSAGING_SENDER_ID=
VITE_FIREBASE_APP_ID=
VITE_FIREBASE_MEASUREMENT_ID=

# Feature Flags
VITE_USE_EMULATOR=false
VITE_ENABLE_ANALYTICS=true
VITE_ENABLE_CHAT=true
VITE_ENABLE_AImodifications=true
```

### How to Find Firebase Config

```
Firebase Console
→ Project Settings
→ General tab
→ Scroll down to "Your apps"
→ Select Web app
→ Copy firebaseConfig object
```

---

## Troubleshooting Deployment Issues

### Issue: Build Fails

**Solution**:

```bash
# Clear cache
rm -rf node_modules dist
npm install
npm run build
```

### Issue: Firebase Authentication Not Working

**Solution**:

```bash
# Check:
1. Firebase project ID is correct
2. API key is unrestricted (Firebase Console → Credentials)
3. Authentication method is enabled (Email/Password, Google, etc.)
4. CORS is configured if calling from different domain
```

### Issue: Service Worker Not Registering

**Solution**:

```bash
# Firebase Hosting requires HTTPS
# Check:
1. Site is served over HTTPS (required)
2. Service worker file is accessible at /service-worker.js
3. Check browser console for SW registration errors
4. DevTools → Application → Service Workers tab
```

### Issue: 404 Errors on Translation Files

**Solution**:

```bash
# Verify:
1. All 13 locale files in public/locales/
2. i18n.ts configuration has all 13 languages imported
3. File names exactly match (lowercase): bn.json, ta.json, etc.
4. Build includes locale files in dist/
```

### Issue: Images Not Loading in Production

**Solution**:

```bash
# Check:
1. Image paths are relative or absolute
2. Public assets copied to dist/
3. Asset cache headers not too aggressive
4. Image format support (WebP fallback to PNG/JPG)
```

---

## Post-Deployment Checklist

After deployment, verify:

- [ ] App loads at yourdomain.com
- [ ] All pages accessible
- [ ] Search functionality works
- [ ] Filters apply correctly
- [ ] Comparison tool works
- [ ] PDF export works
- [ ] All 13 languages switchable
- [ ] Language persists on refresh
- [ ] Mobile responsive
- [ ] Auth workflow works (sign up, login, logout)
- [ ] User preferences saved
- [ ] Analytics events firing
- [ ] Service worker caching offline resources
- [ ] PWA installable on mobile
- [ ] No console errors in production
- [ ] Performance metrics acceptable

---

## Monitoring & Maintenance

### Weekly

- Review Firebase error logs
- Check analytics for unusual traffic
- Verify all features working

### Monthly

- Update dependencies: `npm update`
- Run security audit: `npm audit`
- Review Firestore read/write costs
- Check performance metrics

### Quarterly

- Run full Lighthouse audit
- Review and update security headers
- Audit third-party dependencies
- Performance optimization review

### Annually

- Major dependency updates
- Security audit by third party
- Accessibility audit (WCAG)
- Disaster recovery drill

---

## Support & Escalation

### Issue Resolution Path

1. Check console errors (DevTools)
2. Check Firebase logs (Console)
3. Review Analytics dashboard
4. Check Sentry error tracking
5. Review recent code changes
6. Rollback to previous version if needed

### Rollback Procedure

```bash
# Vercel
vercel rollback

# Firebase
firebase deploy --only hosting:@previousVersion

# Netlify (via Deploys page)
# Click "Restore" on previous deployment

# Manual hosting
# Replace dist/ with previous backup
```

---

## FAQ

**Q: Can I use SQLite instead of Firestore?**  
A: Yes, but you'll need to create a backend API. Firebase offers free tier for getting started.

**Q: How many users can the free Firebase plan support?**  
A: ~50,000 monthly active users with reasonable usage. Monitor your Firestore costs in the console.

**Q: Can I add my own domain?**  
A: Yes. In your hosting platform (Vercel/Firebase/Netlify), point your domain's DNS to their nameservers.

**Q: Is offline functionality automatic?**  
A: Yes. Service worker is included. Test in DevTools → Network → Offline.

**Q: How do I update the app after deployment?**  
A: Just deploy again. Service workers will update on user's next visit.

**Q: Can I add more languages?**  
A: Yes. Add locale JSON file and update src/i18n/i18n.ts with the new language.

---

## Success Criteria for Production

✅ All core features functional  
✅ All 13 languages load correctly  
✅ Build completes in < 5 seconds  
✅ No critical console errors  
✅ Lighthouse Performance > 90  
✅ Firebase auth working  
✅ PWA installable  
✅ Service worker caching  
✅ Analytics tracking  
✅ Mobile responsive  
✅ Zero runtime crashes  
✅ Sub-2 second page load  

---

## Final Verification Command

```bash
# Build and verify size
npm run build
echo "Build completed. Checking bundle size:"
du -sh dist/

# Test locally
npm run preview

# Visit http://localhost:4173
# Test all features, all languages, offline mode
```

---

**You're ready to deploy! 🚀**

For questions, refer to documentation:

- [Vite Deployment Guide](https://vitejs.dev/guide/static-deploy.html)
- [Firebase Hosting Docs](https://firebase.google.com/docs/hosting)
- [React 19 Guide](https://react.dev)
- [i18next Documentation](https://www.i18next.com)

**Good luck! 🎉**
