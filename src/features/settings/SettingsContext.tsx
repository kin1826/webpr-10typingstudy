import { createContext, useContext, type ReactNode } from 'react'
import type { UserSettings } from '../../contracts'
import { useServices } from '../../app/services'

export interface SettingsContextValue {
  settings: UserSettings
  updateSettings: (patch: Partial<UserSettings>) => void
}

const SettingsContext = createContext<SettingsContextValue | null>(null)

export function SettingsProvider({
  value,
  children,
}: {
  value: SettingsContextValue
  children: ReactNode
}) {
  return (
    <SettingsContext.Provider value={value}>
      {children}
    </SettingsContext.Provider>
  )
}

export function useAppSettings(): SettingsContextValue {
  const ctx = useContext(SettingsContext)
  const services = useServices()
  if (ctx) return ctx
  return {
    settings: services.getSettings(),
    updateSettings: (patch) => services.updateSettings(patch),
  }
}

