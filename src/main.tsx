import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import '@fontsource/oswald/cyrillic-700.css'
import '@fontsource/oswald/latin-700.css'
import '@fontsource/cormorant-garamond/cyrillic-400.css'
import '@fontsource/caveat/cyrillic-500.css'
import './index.css'
import { App } from './App'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
