import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router'
import { I18nProvider } from './i18n'
import './index.css'
import App from './App.tsx'
import { SessionProvider } from './auth/SessionProvider'
import { StarsProvider } from './components/stars/StarsProvider'
import { ToastProvider } from './components/ui'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <I18nProvider>
      <ToastProvider>
        <SessionProvider>
          <StarsProvider>
            <BrowserRouter>
              <App />
            </BrowserRouter>
          </StarsProvider>
        </SessionProvider>
      </ToastProvider>
    </I18nProvider>
  </StrictMode>,
)
