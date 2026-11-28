import { useState } from 'react'
import { AppRoutes } from '../routes'
import { createTypePX } from '../services/createTypePX'
import { ServicesProvider } from './services'

export function App() {
  const [services] = useState(() => createTypePX())
  return (
    <ServicesProvider services={services}>
      <AppRoutes />
    </ServicesProvider>
  )
}
