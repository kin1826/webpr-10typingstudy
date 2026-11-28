import { Link } from 'react-router'
import { Gamepad2 } from 'lucide-react'
import { getUIStrings, useAppSettings } from '../features/settings'

export function GamesRoute() {
  const { settings } = useAppSettings()
  const strings = getUIStrings(settings.language)

  return (
    <section
      className="w-full max-w-[760px] flex flex-col gap-4 py-6"
      aria-labelledby="tp-games-heading"
    >
      <div className="flex items-center gap-2.5">
        <Gamepad2
          size={22}
          aria-hidden="true"
          style={{ color: 'var(--accent)' }}
        />
        <h1 id="tp-games-heading" className="m-0 text-2xl font-semibold">
          {strings.gamesHeading}
        </h1>
      </div>
      <p
        className="m-0 text-base leading-relaxed"
        style={{ color: 'var(--text-secondary)' }}
      >
        {strings.gamesPlaceholder}
      </p>
      <div>
        <Link
          to="/test"
          className="inline-flex items-center px-4 py-2 text-sm font-semibold no-underline"
          style={{
            borderRadius: 'var(--radius-button)',
            backgroundColor: 'var(--accent)',
            color: 'var(--accent-contrast)',
          }}
        >
          {strings.backToTest}
        </Link>
      </div>
    </section>
  )
}

