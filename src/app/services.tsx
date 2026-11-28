import { createContext, useContext, type ReactNode } from 'react'
import type { TypePX } from '../contracts'

const ServicesContext = createContext<TypePX | null>(null)

export function ServicesProvider({
  services,
  children,
}: {
  services: TypePX
  children: ReactNode
}) {
  return (
    <ServicesContext.Provider value={services}>
      {children}
    </ServicesContext.Provider>
  )
}

export function useServices(): TypePX {
  const services = useContext(ServicesContext)
  if (!services)
    throw new Error('A TypePX adapter must be supplied by ServicesProvider')
  return services
}
