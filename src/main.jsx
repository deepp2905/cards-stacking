import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { DialRoot } from 'dialkit'
import 'dialkit/styles.css'
import './index.css'
import App from './App.jsx'

const autoplay = /^\/demo(?:\/index\.html|\/)?$/.test(window.location.pathname)

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App autoplay={autoplay} />
    {!autoplay && <DialRoot position="top-right" defaultOpen={false} productionEnabled />}
  </StrictMode>,
)
