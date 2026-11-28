import type { StorageIssue, Stored } from '../../contracts'

export type BrowserStorage = Pick<Storage, 'getItem' | 'setItem'>
export type GetStorage = () => BrowserStorage

export function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

export function createStore<T>(
  getStorage: GetStorage,
  key: string,
  initial: T,
  decode: (value: unknown, invalid: () => void) => T,
) {
  type Update = (current: T) => T
  let cached = initial
  let issue: StorageIssue | null = null
  // Replay writes that could not reach disk on top of the latest stored value.
  let pending: Update[] = []

  function invalid() {
    issue = 'invalid'
  }

  function load(): { storage: BrowserStorage; data: T } | null {
    let storage: BrowserStorage
    let raw: string | null
    try {
      storage = getStorage()
      raw = storage.getItem(key)
    } catch {
      issue = 'unavailable'
      return null
    }

    if (raw === null) {
      if (pending.length === 0) issue = null
      return { storage, data: initial }
    }

    let parsed: unknown
    try {
      parsed = JSON.parse(raw)
    } catch {
      invalid()
      return { storage, data: initial }
    }
    if (isRecord(parsed) && Number.isSafeInteger(parsed.schemaVersion)) {
      const version = Number(parsed.schemaVersion)
      if (version > 1) {
        issue = 'unsupported-version'
        return null
      }
      if (version === 1) {
        if (pending.length === 0) issue = null
        return { storage, data: decode(parsed.data, invalid) }
      }
    }
    invalid()
    return { storage, data: initial }
  }

  function read() {
    const disk = load()
    if (disk) cached = pending.reduce((data, update) => update(data), disk.data)
    return cached
  }

  read()
  return {
    read,
    update(apply: Update) {
      const disk = load()
      const before = disk
        ? pending.reduce((data, update) => update(data), disk.data)
        : cached
      cached = apply(before)
      if (cached === before && pending.length === 0) return
      if (disk) {
        const envelope: Stored<T> = { schemaVersion: 1, data: cached }
        try {
          disk.storage.setItem(key, JSON.stringify(envelope))
          pending = []
          issue = null
          return
        } catch (error) {
          issue =
            isRecord(error) &&
            (error.name === 'QuotaExceededError' ||
              error.name === 'NS_ERROR_DOM_QUOTA_REACHED')
              ? 'quota'
              : 'unavailable'
        }
      }
      if (cached !== before) pending.push(apply)
    },
    getIssue: () => issue,
  }
}
