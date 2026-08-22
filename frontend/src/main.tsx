import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.tsx'

// Force browser to refresh cached favicon
if (typeof document !== 'undefined') {
  const iconLink = document.querySelector("link[rel*='icon']") as HTMLLinkElement;
  if (iconLink) {
    iconLink.href = `/globetrotter.svg?v=${Date.now()}`;
  }
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
