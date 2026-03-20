import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { validateEnvironment } from './utils/validateEnvironment'
import './design-system.css'
import './ui-kit/pharma-ui-kit.css'
import './index.css'
import './shared/styles/Button.css'
import './shared/styles/Card.css'
import './shared/styles/Form.css'
import './shared/styles/Alert.css'
import './shared/styles/Modal.css'
import './shared/styles/GlassmorphismCard.css'
import './shared/styles/PageTransition.css'
import './i18n'
import App from './App.tsx'
import { Providers } from './app/providers'
import { registerServiceWorker } from './features/pwa/service-worker-register'
import { DatabaseLoader } from './features/db/DatabaseLoader'
import { logger } from './utils/logger'

// Validate environment variables before initializing app
validateEnvironment()

// Register Service Worker for PWA & offline support
registerServiceWorker().catch(err => logger.error('Failed to register SW:', { err }))

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <DatabaseLoader>
      <Providers>
        <App />
      </Providers>
    </DatabaseLoader>
  </StrictMode>,
)
