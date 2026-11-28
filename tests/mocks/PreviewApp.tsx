import { BrowserRouter } from 'react-router'
import { ServicesProvider } from '../../src/app/services'
import { AppRoutes } from '../../src/routes'
import { createMockTypePX, type MockTypePXOptions } from './mockTypePX'

export function MockPreviewApp({ options }: { options?: MockTypePXOptions }) {
  const services = createMockTypePX(options)
  return (
    <ServicesProvider services={services}>
      <BrowserRouter>
        <AppRoutes />
      </BrowserRouter>
    </ServicesProvider>
  )
}

