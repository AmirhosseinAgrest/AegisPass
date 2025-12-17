import { AppSettings, GeneratorSettings, SecuritySettings } from '../types'

const STORAGE_KEYS = {
  THEME: 'aegispass_theme',
  SETTINGS: 'aegispass_settings',
  VAULT: 'aegispass_vault',
  MASTER_HASH: 'aegispass_master_hash',
  IS_SETUP: 'aegispass_is_setup',
  LAST_ACTIVITY: 'aegispass_last_activity',
}

export async function getStorageItem<T>(key: string): Promise<T | null> {
  return new Promise((resolve) => {
    if (typeof chrome !== 'undefined' && chrome.storage) {
      chrome.storage.local.get([key], (result) => {
        resolve(result[key] ?? null)
      })
    } else {
      const item = localStorage.getItem(key)
      resolve(item ? JSON.parse(item) : null)
    }
  })
}

export async function setStorageItem<T>(key: string, value: T): Promise<void> {
  return new Promise((resolve) => {
    if (typeof chrome !== 'undefined' && chrome.storage) {
      chrome.storage.local.set({ [key]: value }, () => {
        resolve()
      })
    } else {
      localStorage.setItem(key, JSON.stringify(value))
      resolve()
    }
  })
}

export async function removeStorageItem(key: string): Promise<void> {
  return new Promise((resolve) => {
    if (typeof chrome !== 'undefined' && chrome.storage) {
      chrome.storage.local.remove([key], () => {
        resolve()
      })
    } else {
      localStorage.removeItem(key)
      resolve()
    }
  })
}

export async function clearStorage(): Promise<void> {
  return new Promise((resolve) => {
    if (typeof chrome !== 'undefined' && chrome.storage) {
      chrome.storage.local.clear(() => {
        resolve()
      })
    } else {
      localStorage.clear()
      resolve()
    }
  })
}

export function getDefaultGeneratorSettings(): GeneratorSettings {
  return {
    length: 20,
    lowercase: true,
    uppercase: true,
    numbers: true,
    symbols: true,
    avoidAmbiguous: false,
    pronounceable: false,
    passphraseMode: false,
    passphraseLength: 4,
    passphraseSeparator: '-',
    passphraseCapitalize: true,
    passphraseIncludeNumber: true,
  }
}

export function getDefaultSecuritySettings(): SecuritySettings {
  return {
    autoLockEnabled: true,
    autoLockTimeout: 5,
    clearClipboardEnabled: true,
    clipboardTimeout: 30,
    showPasswordStrength: true,
    requirePasswordForExport: true,
  }
}

export function getDefaultSettings(): AppSettings {
  return {
    theme: 'system',
    language: 'en',
    generator: getDefaultGeneratorSettings(),
    security: getDefaultSecuritySettings(),
  }
}

export async function loadSettings(): Promise<AppSettings> {
  const saved = await getStorageItem<AppSettings>(STORAGE_KEYS.SETTINGS)
  if (saved) {
    return {
      ...getDefaultSettings(),
      ...saved,
      generator: { ...getDefaultGeneratorSettings(), ...saved.generator },
      security: { ...getDefaultSecuritySettings(), ...saved.security },
    }
  }
  return getDefaultSettings()
}

export async function saveSettings(settings: AppSettings): Promise<void> {
  await setStorageItem(STORAGE_KEYS.SETTINGS, settings)
}

export async function getStorageUsage(): Promise<{ used: number; total: number }> {
  return new Promise((resolve) => {
    if (typeof chrome !== 'undefined' && chrome.storage) {
      chrome.storage.local.getBytesInUse(null, (bytesInUse) => {
        resolve({
          used: bytesInUse,
          total: chrome.storage.local.QUOTA_BYTES || 5242880,
        })
      })
    } else {
      let used = 0
      for (let i = 0; i < localStorage.length; i++) {
        const key = localStorage.key(i)
        if (key) {
          used += (localStorage.getItem(key) || '').length * 2
        }
      }
      resolve({ used, total: 5242880 })
    }
  })
}

export { STORAGE_KEYS }