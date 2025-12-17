import React, { createContext, useState, useCallback, useEffect, useRef } from 'react'
import { Page, AppState, AppSettings } from '../types'
import { getStorageItem, setStorageItem, STORAGE_KEYS, loadSettings, saveSettings, getDefaultSettings } from '../utils/storage'
import { generateMasterPasswordHash, verifyMasterPassword } from '../utils/crypto'
import { setLanguage } from '../utils/i18n'

interface AppContextValue {
  state: AppState
  setCurrentPage: (page: Page) => void
  setLocked: (locked: boolean) => void
  setSetup: (setup: boolean) => void
  setupMasterPassword: (password: string) => Promise<boolean>
  unlockWithPassword: (password: string) => Promise<boolean>
  lockVault: () => void
  updateActivity: () => void
  getMasterPasswordHash: () => string | null
  updateSettings: (settings: Partial<AppSettings>) => Promise<void>
  resetAllData: () => Promise<void>
}

export const AppContext = createContext<AppContextValue | null>(null)

interface AppProviderProps {
  children: React.ReactNode
}

export function AppProvider({ children }: AppProviderProps) {
  const [state, setState] = useState<AppState>({
    isLocked: true,
    isSetup: false,
    currentPage: 'generator',
    masterPasswordHash: null,
    lastActivity: Date.now(),
    currentUrl: null,
    currentDomain: null,
    settings: getDefaultSettings()
  })

  const autoLockTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  useEffect(() => {
    const loadAppState = async () => {
      const isSetup = await getStorageItem<boolean>(STORAGE_KEYS.IS_SETUP)
      const masterHash = await getStorageItem<string>(STORAGE_KEYS.MASTER_HASH)
      const settings = await loadSettings()

      setLanguage(settings.language)

      setState((prev) => ({
        ...prev,
        isSetup: isSetup ?? false,
        isLocked: isSetup ? true : false,
        masterPasswordHash: masterHash,
        currentPage: isSetup ? 'lock' : 'setup',
        settings
      }))
    }
    loadAppState()
  }, [])

  useEffect(() => {
    if (autoLockTimerRef.current) {
      clearTimeout(autoLockTimerRef.current)
    }

    if (
      !state.isLocked &&
      state.settings.security.autoLockEnabled &&
      state.settings.security.autoLockTimeout > 0
    ) {
      const timeout = state.settings.security.autoLockTimeout * 60 * 1000
      autoLockTimerRef.current = setTimeout(() => {
        lockVault()
      }, timeout)
    }

    return () => {
      if (autoLockTimerRef.current) {
        clearTimeout(autoLockTimerRef.current)
      }
    }
  }, [state.lastActivity, state.isLocked, state.settings.security.autoLockEnabled, state.settings.security.autoLockTimeout])

  const setCurrentPage = useCallback((page: Page) => {
    setState((prev) => ({ ...prev, currentPage: page, lastActivity: Date.now() }))
  }, [])

  const setLocked = useCallback((locked: boolean) => {
    setState((prev) => ({ ...prev, isLocked: locked }))
  }, [])

  const setSetup = useCallback((setup: boolean) => {
    setState((prev) => ({ ...prev, isSetup: setup }))
  }, [])

  const setupMasterPassword = useCallback(async (password: string): Promise<boolean> => {
    try {
      const hash = await generateMasterPasswordHash(password)
      await setStorageItem(STORAGE_KEYS.MASTER_HASH, hash)
      await setStorageItem(STORAGE_KEYS.IS_SETUP, true)

      setState((prev) => ({
        ...prev,
        isSetup: true,
        isLocked: false,
        masterPasswordHash: hash,
        currentPage: 'generator',
        lastActivity: Date.now()
      }))

      return true
    } catch {
      return false
    }
  }, [])

  const unlockWithPassword = useCallback(async (password: string): Promise<boolean> => {
    try {
      const storedHash = await getStorageItem<string>(STORAGE_KEYS.MASTER_HASH)
      if (!storedHash) return false

      const isValid = await verifyMasterPassword(password, storedHash)
      if (isValid) {
        setState((prev) => ({
          ...prev,
          isLocked: false,
          currentPage: 'generator',
          lastActivity: Date.now()
        }))
        return true
      }
      return false
    } catch {
      return false
    }
  }, [])

  const lockVault = useCallback(() => {
    setState((prev) => ({
      ...prev,
      isLocked: true,
      currentPage: 'lock'
    }))
  }, [])

  const updateActivity = useCallback(() => {
    setState((prev) => ({ ...prev, lastActivity: Date.now() }))
  }, [])

  const getMasterPasswordHash = useCallback(() => {
    return state.masterPasswordHash
  }, [state.masterPasswordHash])

  const updateSettings = useCallback(async (updates: Partial<AppSettings>) => {
    const newSettings = { ...state.settings, ...updates }

    if (updates.language) {
      setLanguage(updates.language)
    }

    await saveSettings(newSettings)

    setState((prev) => ({
      ...prev,
      settings: newSettings,
      lastActivity: Date.now()
    }))
  }, [state.settings])

  const resetAllData = useCallback(async () => {
    await setStorageItem(STORAGE_KEYS.IS_SETUP, false)
    await setStorageItem(STORAGE_KEYS.MASTER_HASH, null)
    await setStorageItem(STORAGE_KEYS.VAULT, null)
    await setStorageItem(STORAGE_KEYS.SETTINGS, null)

    setState({
      isLocked: true,
      isSetup: false,
      currentPage: 'setup',
      masterPasswordHash: null,
      lastActivity: Date.now(),
      currentUrl: null,
      currentDomain: null,
      settings: getDefaultSettings()
    })
  }, [])

  return (
    <AppContext.Provider value={{
      state,
      setCurrentPage,
      setLocked,
      setSetup,
      setupMasterPassword,
      unlockWithPassword,
      lockVault,
      updateActivity,
      getMasterPasswordHash,
      updateSettings,
      resetAllData
    }}>
      {children}
    </AppContext.Provider>
  )
}