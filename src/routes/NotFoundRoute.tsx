import { Link } from 'react-router'
import { getUIStrings, useAppSettings } from '../features/settings'

export function NotFoundRoute() {
  const { settings } = useAppSettings()
  const strings = getUIStrings(settings.language)

  return (
    <section className="w-full max-w-[760px] flex flex-col gap-4 py-6">
      <p className="m-0 text-base" style={{ color: 'var(--text-secondary)' }}>
        {strings.notFound}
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

