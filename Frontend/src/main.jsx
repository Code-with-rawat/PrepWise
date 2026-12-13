import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './style.scss'
import { loadRuntimeConfig } from './config/runtimeConfig.js'

async function bootstrap() {
  await loadRuntimeConfig()
  const { default: App } = await import('./App.jsx')

  createRoot(document.getElementById('root')).render(
    <StrictMode>
      <App />
    </StrictMode>,
  )
}

bootstrap().catch((error) => {
  console.error('Failed to start app:', error)
  const root = document.getElementById('root')
  if (root) {
    root.textContent = 'App configuration failed to load.'
  }
})

