import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router'
import { App } from './app/App'
import './app/base.css'

const root = createRoot(document.getElementById('root')!)

// U01 preview uses in-memory fixtures until the application service is ready.
if (import.meta.env.DEV) {
  void import('../tests/mocks/PreviewApp').then(({ MockPreviewApp }) => {
    root.render(
      <StrictMode>
        <MockPreviewApp />
      </StrictMode>,
    )
  })
} else {
  root.render(
    <StrictMode>
      <BrowserRouter>
        <App />
      </BrowserRouter>
    </StrictMode>,
  )
}
