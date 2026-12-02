import type { Language, UserSettings } from '../../contracts'
import { createStore, isRecord, type GetStorage } from '../storage'

export const settingsKey = 'typepx:settings'

const defaults: UserSettings = {
  language: 'vi',
  theme: 'light',
  sound: false,
  soundProfile: 'blue',
  fontSize: 3,
  lines: 3,
  showInput: false,
}

export function isLanguage(value: unknown): value is Language {
  return value === 'vi' || value === 'en'
}

function isTheme(value: unknown): value is UserSettings['theme'] {
  return value === 'light' || value === 'dark'
}

function isBoolean(value: unknown): value is boolean {
  return typeof value === 'boolean'
}

function isSoundProfile(value: unknown): value is UserSettings['soundProfile'] {
  return value === 'blue' || value === 'red'
}

function isLevel(value: unknown): value is UserSettings['lines'] {
  return (
    typeof value === 'number' &&
    Number.isInteger(value) &&
    value >= 1 &&
    value <= 5
  )
}

function readFields(
  value: unknown,
  baseline: UserSettings,
  onInvalid?: () => void,
): UserSettings {
  const fields = isRecord(value) ? value : {}
  function field<K extends keyof UserSettings>(
    key: K,
    valid: (value: unknown) => value is UserSettings[K],
  ): UserSettings[K] {
    const candidate = fields[key]
    if (valid(candidate)) return candidate
    onInvalid?.()
    return baseline[key]
  }

  return {
    language: field('language', isLanguage),
    theme: field('theme', isTheme),
    sound: field('sound', isBoolean),
    soundProfile: Object.hasOwn(fields, 'soundProfile')
      ? field('soundProfile', isSoundProfile)
      : baseline.soundProfile,
    fontSize: field('fontSize', isLevel),
    lines: field('lines', isLevel),
    showInput: field('showInput', isBoolean),
  }
}

export function createSettings(getStorage: GetStorage) {
  const store = createStore(
    getStorage,
    settingsKey,
    defaults,
    (data, invalid) => readFields(data, defaults, invalid),
  )
  return {
    getSettings: () => ({ ...store.read() }),
    updateSettings(patch: Partial<UserSettings>) {
      const validated = { ...patch }
      store.update((current) => {
        const next = readFields(validated, current)
        return Object.keys(next).some(
          (field) =>
            next[field as keyof UserSettings] !==
            current[field as keyof UserSettings],
        )
          ? next
          : current
      })
    },
    getIssue: store.getIssue,
  }
}
