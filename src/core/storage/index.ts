const STORAGE_KEY = {
  TRANSFER_HISTORY: 'airqr_transfer_history',
  SETTINGS: 'airqr_settings',
}

export const saveTransferHistory = (sessions: unknown[]): void => {
  if (typeof localStorage === 'undefined') return
  try {
    localStorage.setItem(
      STORAGE_KEY.TRANSFER_HISTORY,
      JSON.stringify(sessions)
    )
  } catch {
    console.error('Failed to save transfer history')
  }
}

export const loadTransferHistory = <T>(): T[] => {
  if (typeof localStorage === 'undefined') return []
  try {
    const data = localStorage.getItem(STORAGE_KEY.TRANSFER_HISTORY)
    return data ? JSON.parse(data) : []
  } catch {
    return []
  }
}

export const clearTransferHistory = (): void => {
  if (typeof localStorage === 'undefined') return
  try {
    localStorage.removeItem(STORAGE_KEY.TRANSFER_HISTORY)
  } catch {
    console.error('Failed to clear transfer history')
  }
}

export const saveSetting = (key: string, value: unknown): void => {
  if (typeof localStorage === 'undefined') return
  try {
    const settings = JSON.parse(
      localStorage.getItem(STORAGE_KEY.SETTINGS) || '{}'
    )
    settings[key] = value
    localStorage.setItem(STORAGE_KEY.SETTINGS, JSON.stringify(settings))
  } catch {
    console.error('Failed to save setting')
  }
}

export const loadSetting = <T>(key: string, defaultValue: T): T => {
  if (typeof localStorage === 'undefined') return defaultValue
  try {
    const settings = JSON.parse(
      localStorage.getItem(STORAGE_KEY.SETTINGS) || '{}'
    )
    return settings[key] ?? defaultValue
  } catch {
    return defaultValue
  }
}
