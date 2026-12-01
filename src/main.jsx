import '@fontsource/barlow/latin-400.css'
import '@fontsource/barlow/latin-500.css'
import '@fontsource/barlow/latin-600.css'
import '@fontsource/barlow-semi-condensed/latin-500.css'
import '@fontsource/barlow-semi-condensed/latin-600.css'
import '@fontsource/barlow-semi-condensed/latin-700.css'
import '@fontsource/barlow-semi-condensed/latin-900.css'
import '@fontsource/jetbrains-mono/latin-400.css'
import '@fontsource/jetbrains-mono/latin-500.css'
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import { registerSW } from 'virtual:pwa-register'
import App from './App.jsx'
import { saveSnapshot } from './lib/backup.js'
import { getData } from './lib/store.js'
import './styles/theme.css'

registerSW({ immediate: true })

// Daily backup: the first visit each day keeps a snapshot
saveSnapshot(getData())

createRoot(document.getElementById('root')).render(
  <StrictMode>
    {/* Signing in or out updates at once, so the address must too. As a transition it
        would lag a render behind and flash the wrong page. */}
    <BrowserRouter useTransitions={false}>
      <App />
    </BrowserRouter>
  </StrictMode>,
)
