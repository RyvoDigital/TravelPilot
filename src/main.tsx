import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import '@fontsource-variable/onest'
import './index.css'
import App from './App'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
import { useApp } from './state/store'
if (import.meta.env.DEV) (window as unknown as { __app: typeof useApp }).__app = useApp
