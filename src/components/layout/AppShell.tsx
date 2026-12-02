import { flushSync } from 'react-dom'
import {
  useCallback,
  useEffect,
  useId,
  useRef,
  useState,
  type ReactNode,
} from 'react'
import { NavLink, Outlet, matchPath, useLocation } from 'react-router'
import { Moon, Settings, Sun } from 'lucide-react'
import '../../styles/global.css'
import { useServices } from '../../app/services'
import type { Language, UserSettings } from '../../contracts'
import {
  SettingsPanel,
  SettingsProvider,
  getUIStrings,
} from '../../features/settings'
import { SelectionIndicator } from '../SelectionIndicator'
import { BrandMark } from './BrandMark'

const LANGUAGES: readonly Language[] = ['vi', 'en']
const MODE_LINKS = [
  { path: '/test', label: 'navTest' },
  { path: '/study', label: 'navStudy' },
  { path: '/games', label: 'navGames' },
] as const

export function AppShell({ children }: { children?: ReactNode }) {
  const services = useServices()
  const [settings, setSettings] = useState<UserSettings>(() =>
    services.getSettings(),
  )
  const [settingsOpen, setSettingsOpen] = useState(false)
  const settingsButtonRef = useRef<HTMLButtonElement>(null)
  const settingsPanelId = useId()
  const strings = getUIStrings(settings.language)
  const { pathname } = useLocation()
  const activeMode = MODE_LINKS.findIndex(({ path }) =>
    matchPath({ path, end: false }, pathname),
  )

  useEffect(() => {
    document.documentElement.dataset.theme = settings.theme
    document.documentElement.lang = settings.language
  }, [settings.theme, settings.language])

  const handleUpdateSettings = useCallback(
    (patch: Partial<UserSettings>) => {
      services.updateSettings(patch)
      setSettings(services.getSettings())
    },
    [services],
  )

  const handleCloseSettings = useCallback(() => {
    setSettingsOpen(false)
    settingsButtonRef.current?.focus()
  }, [])

  const isDark = settings.theme === 'dark'

  function toggleTheme(button: HTMLButtonElement) {
    const applyTheme = () =>
      handleUpdateSettings({ theme: isDark ? 'light' : 'dark' })
    if (
      !document.startViewTransition ||
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      applyTheme()
      return
    }

    const bounds = button.getBoundingClientRect()
    const root = document.documentElement
    root.style.setProperty('--theme-top', bounds.top + 'px')
    root.style.setProperty('--theme-left', bounds.left + 'px')
    root.style.setProperty(
      '--theme-bottom',
      root.clientHeight - bounds.bottom + 'px',
    )
    root.style.setProperty(
      '--theme-right',
      root.clientWidth - bounds.right + 'px',
    )
    document.startViewTransition(() => flushSync(applyTheme))
  }

  return (
    <SettingsProvider
      value={{ settings, updateSettings: handleUpdateSettings }}
    >
      <div className="tp-shell" data-theme={settings.theme}>
        <header className="tp-header">
          <div className="tp-header-inner">
            <NavLink to="/test" className="tp-brand">
              <BrandMark />
              <span>TypePX</span>
            </NavLink>

            <nav aria-label={strings.navLabel} className="tp-nav">
              <div className="tp-segmented tp-mode-nav">
                <SelectionIndicator index={activeMode} />
                {MODE_LINKS.map(({ path, label }) => (
                  <NavLink
                    key={path}
                    to={path}
                    className="tp-nav-link tp-mode-link"
                  >
                    {strings[label]}
                  </NavLink>
                ))}
              </div>
              <NavLink
                to="/history"
                className="tp-nav-link tp-history-nav-link"
              >
                {strings.navHistory}
              </NavLink>
            </nav>

            <div className="tp-header-controls">
              <div
                role="group"
                aria-label={strings.langGroupLabel}
                className="tp-segmented tp-header-language"
              >
                <SelectionIndicator
                  index={LANGUAGES.indexOf(settings.language)}
                />
                {LANGUAGES.map((lang) => {
                  const active = settings.language === lang
                  return (
                    <button
                      key={lang}
                      type="button"
                      aria-pressed={active}
                      onClick={() => handleUpdateSettings({ language: lang })}
                      className="tp-lang-btn"
                    >
                      {lang.toUpperCase()}
                    </button>
                  )
                })}
              </div>

              <button
                type="button"
                aria-label={isDark ? strings.themeToLight : strings.themeToDark}
                title={isDark ? strings.themeToLight : strings.themeToDark}
                onClick={(event) => toggleTheme(event.currentTarget)}
                className="tp-icon-btn"
              >
                {isDark ? (
                  <Sun size={18} aria-hidden="true" />
                ) : (
                  <Moon size={18} aria-hidden="true" />
                )}
              </button>

              <button
                ref={settingsButtonRef}
                type="button"
                aria-label={strings.settingsOpen}
                title={strings.settingsOpen}
                aria-expanded={settingsOpen}
                aria-controls={settingsPanelId}
                onClick={() => setSettingsOpen((prev) => !prev)}
                className="tp-icon-btn"
              >
                <Settings size={18} aria-hidden="true" />
              </button>

              <SettingsPanel
                id={settingsPanelId}
                open={settingsOpen}
                settings={settings}
                onUpdate={handleUpdateSettings}
                onClose={handleCloseSettings}
              />
            </div>
          </div>
        </header>

        <main className="tp-main">{children ?? <Outlet />}</main>

        <footer className="tp-footer">{strings.footer}</footer>
      </div>
    </SettingsProvider>
  )
}
