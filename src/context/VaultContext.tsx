import React, { createContext, useState, useCallback, useRef } from 'react'
import { PasswordEntry, VaultData, VaultState, Category, CryptoKeys, EncryptedVault, SecureNote } from '../types'
import { getStorageItem, setStorageItem, STORAGE_KEYS } from '../utils/storage'
import {
  createCryptoKeys,
  encryptVault,
  decryptVault,
  generateSecureId
} from '../utils/crypto'

interface VaultContextValue {
  state: VaultState
  entries: PasswordEntry[]
  notes: SecureNote[]
  filteredEntries: PasswordEntry[]
  initializeVault: (masterPassword: string) => Promise<boolean>
  unlockVault: (masterPassword: string) => Promise<boolean>
  lockVault: () => void
  addEntry: (entry: Omit<PasswordEntry, 'id' | 'createdAt' | 'updatedAt'>) => Promise<boolean>
  updateEntry: (id: string, entry: Partial<PasswordEntry>) => Promise<boolean>
  deleteEntry: (id: string) => Promise<boolean>
  setSearchQuery: (query: string) => void
  setSelectedCategory: (category: Category) => void
  setSortBy: (sortBy: 'title' | 'date' | 'category') => void
  setSortOrder: (order: 'asc' | 'desc') => void
  toggleFavorite: (id: string) => Promise<boolean>
  getEntryById: (id: string) => PasswordEntry | undefined
  addNote: (note: Omit<SecureNote, 'id' | 'createdAt' | 'updatedAt'>) => Promise<boolean>
  updateNote: (id: string, note: Partial<SecureNote>) => Promise<boolean>
  deleteNote: (id: string) => Promise<boolean>
  toggleNotePin: (id: string) => Promise<boolean>
  getNoteById: (id: string) => SecureNote | undefined
  markAsCompromised: (id: string, compromised: boolean) => Promise<boolean>
  isInitialized: boolean

  getVaultData: () => VaultData
  importEntries: (entries: PasswordEntry[], merge?: boolean) => Promise<boolean>

  getVaultStats: () => {
    totalPasswords: number
    favoriteCount: number
    weakPasswords: number
    oldPasswords: number
    duplicatePasswords: number
  }
}

export const VaultContext = createContext<VaultContextValue | null>(null)

interface VaultProviderProps {
  children: React.ReactNode
}

function createEmptyVault(): VaultData {
  return {
    entries: [],
    notes: [],
    version: 1,
    lastModified: Date.now()
  }
}

export function VaultProvider({ children }: VaultProviderProps) {
  const [state, setState] = useState<VaultState>({
    entries: [],
    notes: [],
    isLoading: true,
    searchQuery: '',
    selectedCategory: 'all',
    sortBy: 'date',
    sortOrder: 'desc'
  })

  const [isInitialized, setIsInitialized] = useState(false)
  const cryptoKeysRef = useRef<CryptoKeys | null>(null)
  const vaultDataRef = useRef<VaultData | null>(null)

  const saveVault = useCallback(async (): Promise<boolean> => {
    if (!cryptoKeysRef.current || !vaultDataRef.current) return false

    try {
      const encryptedVault = await encryptVault(vaultDataRef.current, cryptoKeysRef.current)
      await setStorageItem(STORAGE_KEYS.VAULT, encryptedVault)

      if (typeof chrome !== 'undefined' && chrome.runtime) {
        chrome.runtime.sendMessage({
          type: 'SAVE_CREDENTIALS',
          payload: { entries: vaultDataRef.current.entries }
        }).catch(() => { })
      }

      return true
    } catch {
      return false
    }
  }, [])


  const initializeVault = useCallback(async (masterPassword: string): Promise<boolean> => {
    try {
      const cryptoKeys = await createCryptoKeys(masterPassword)
      const emptyVault = createEmptyVault()

      cryptoKeysRef.current = cryptoKeys
      vaultDataRef.current = emptyVault

      const encryptedVault = await encryptVault(emptyVault, cryptoKeys)
      await setStorageItem(STORAGE_KEYS.VAULT, encryptedVault)

      setState(prev => ({
        ...prev,
        entries: [],
        notes: [],
        isLoading: false
      }))

      setIsInitialized(true)
      return true
    } catch {
      return false
    }
  }, [])

  const unlockVault = useCallback(async (masterPassword: string): Promise<boolean> => {
    try {
      const encryptedVault = await getStorageItem<EncryptedVault>(STORAGE_KEYS.VAULT)

      if (!encryptedVault) {
        return initializeVault(masterPassword)
      }

      const vaultData = await decryptVault(encryptedVault, masterPassword)
      const cryptoKeys = await createCryptoKeys(
        masterPassword,
        new Uint8Array(
          atob(encryptedVault.salt).split('').map(c => c.charCodeAt(0))
        )
      )

      cryptoKeysRef.current = cryptoKeys
      vaultDataRef.current = {
        ...vaultData,
        notes: vaultData.notes || []
      }

      setState(prev => ({
        ...prev,
        entries: vaultData.entries,
        notes: vaultData.notes || [],
        isLoading: false
      }))

      if (typeof chrome !== 'undefined' && chrome.runtime) {
        chrome.runtime.sendMessage({
          type: 'SAVE_CREDENTIALS',
          payload: { entries: vaultData.entries }
        }).catch(() => { })
      }

      setIsInitialized(true)
      return true
    } catch {
      return false
    }
  }, [initializeVault])

  const lockVault = useCallback(() => {
    cryptoKeysRef.current = null
    vaultDataRef.current = null
    setIsInitialized(false)
    setState({
      entries: [],
      notes: [],
      isLoading: true,
      searchQuery: '',
      selectedCategory: 'all',
      sortBy: 'date',
      sortOrder: 'desc'
    })
  }, [])

  const addEntry = useCallback(async (
    entry: Omit<PasswordEntry, 'id' | 'createdAt' | 'updatedAt'>
  ): Promise<boolean> => {
    if (!vaultDataRef.current) return false

    const newEntry: PasswordEntry = {
      ...entry,
      id: generateSecureId(),
      createdAt: Date.now(),
      updatedAt: Date.now()
    }

    vaultDataRef.current.entries.push(newEntry)
    vaultDataRef.current.lastModified = Date.now()

    setState(prev => ({
      ...prev,
      entries: [...prev.entries, newEntry]
    }))

    return saveVault()
  }, [saveVault])

  const updateEntry = useCallback(async (
    id: string,
    updates: Partial<PasswordEntry>
  ): Promise<boolean> => {
    if (!vaultDataRef.current) return false

    const index = vaultDataRef.current.entries.findIndex(e => e.id === id)
    if (index === -1) return false

    vaultDataRef.current.entries[index] = {
      ...vaultDataRef.current.entries[index],
      ...updates,
      updatedAt: Date.now()
    }
    vaultDataRef.current.lastModified = Date.now()

    setState(prev => ({
      ...prev,
      entries: prev.entries.map(e =>
        e.id === id ? { ...e, ...updates, updatedAt: Date.now() } : e
      )
    }))

    return saveVault()
  }, [saveVault])

  const deleteEntry = useCallback(async (id: string): Promise<boolean> => {
    if (!vaultDataRef.current) return false

    vaultDataRef.current.entries = vaultDataRef.current.entries.filter(e => e.id !== id)
    vaultDataRef.current.lastModified = Date.now()

    setState(prev => ({
      ...prev,
      entries: prev.entries.filter(e => e.id !== id)
    }))

    return saveVault()
  }, [saveVault])

  const toggleFavorite = useCallback(async (id: string): Promise<boolean> => {
    const entry = state.entries.find(e => e.id === id)
    if (!entry) return false
    return updateEntry(id, { favorite: !entry.favorite })
  }, [state.entries, updateEntry])

  const markAsCompromised = useCallback(async (id: string, compromised: boolean): Promise<boolean> => {
    return updateEntry(id, { compromised })
  }, [updateEntry])

  const setSearchQuery = useCallback((query: string) => {
    setState(prev => ({ ...prev, searchQuery: query }))
  }, [])

  const setSelectedCategory = useCallback((category: Category) => {
    setState(prev => ({ ...prev, selectedCategory: category }))
  }, [])

  const setSortBy = useCallback((sortBy: 'title' | 'date' | 'category') => {
    setState(prev => ({ ...prev, sortBy }))
  }, [])

  const setSortOrder = useCallback((order: 'asc' | 'desc') => {
    setState(prev => ({ ...prev, sortOrder: order }))
  }, [])

  const getEntryById = useCallback((id: string): PasswordEntry | undefined => {
    return state.entries.find(e => e.id === id)
  }, [state.entries])

  const addNote = useCallback(async (
    note: Omit<SecureNote, 'id' | 'createdAt' | 'updatedAt'>
  ): Promise<boolean> => {
    if (!vaultDataRef.current) return false

    const newNote: SecureNote = {
      ...note,
      id: generateSecureId(),
      createdAt: Date.now(),
      updatedAt: Date.now()
    }

    if (!vaultDataRef.current.notes) {
      vaultDataRef.current.notes = []
    }

    vaultDataRef.current.notes.push(newNote)
    vaultDataRef.current.lastModified = Date.now()

    setState(prev => ({
      ...prev,
      notes: [...prev.notes, newNote]
    }))

    return saveVault()
  }, [saveVault])

  const updateNote = useCallback(async (
    id: string,
    updates: Partial<SecureNote>
  ): Promise<boolean> => {
    if (!vaultDataRef.current || !vaultDataRef.current.notes) return false

    const index = vaultDataRef.current.notes.findIndex(n => n.id === id)
    if (index === -1) return false

    vaultDataRef.current.notes[index] = {
      ...vaultDataRef.current.notes[index],
      ...updates,
      updatedAt: Date.now()
    }
    vaultDataRef.current.lastModified = Date.now()

    setState(prev => ({
      ...prev,
      notes: prev.notes.map(n =>
        n.id === id ? { ...n, ...updates, updatedAt: Date.now() } : n
      )
    }))

    return saveVault()
  }, [saveVault])

  const deleteNote = useCallback(async (id: string): Promise<boolean> => {
    if (!vaultDataRef.current || !vaultDataRef.current.notes) return false

    vaultDataRef.current.notes = vaultDataRef.current.notes.filter(n => n.id !== id)
    vaultDataRef.current.lastModified = Date.now()

    setState(prev => ({
      ...prev,
      notes: prev.notes.filter(n => n.id !== id)
    }))

    return saveVault()
  }, [saveVault])

  const toggleNotePin = useCallback(async (id: string): Promise<boolean> => {
    const note = state.notes.find(n => n.id === id)
    if (!note) return false
    return updateNote(id, { pinned: !note.pinned })
  }, [state.notes, updateNote])

  const getNoteById = useCallback((id: string): SecureNote | undefined => {
    return state.notes.find(n => n.id === id)
  }, [state.notes])

  const filteredEntries = React.useMemo(() => {
    let result = [...state.entries]

    if (state.selectedCategory !== 'all') {
      result = result.filter(e => e.category === state.selectedCategory)
    }

    if (state.searchQuery) {
      const query = state.searchQuery.toLowerCase()
      result = result.filter(e =>
        e.title.toLowerCase().includes(query) ||
        e.username.toLowerCase().includes(query) ||
        e.url.toLowerCase().includes(query) ||
        e.notes.toLowerCase().includes(query)
      )
    }

    result.sort((a, b) => {
      let comparison = 0

      switch (state.sortBy) {
        case 'title':
          comparison = a.title.localeCompare(b.title)
          break
        case 'date':
          comparison = a.updatedAt - b.updatedAt
          break
        case 'category':
          comparison = a.category.localeCompare(b.category)
          break
      }

      if (a.favorite && !b.favorite) return -1
      if (!a.favorite && b.favorite) return 1

      return state.sortOrder === 'asc' ? comparison : -comparison
    })


    return result
  }, [state.entries, state.selectedCategory, state.searchQuery, state.sortBy, state.sortOrder])

  const getVaultStats = () => {
    const totalPasswords = state.entries.length
    const favoriteCount = state.entries.filter(e => e.favorite).length

    const weakPasswords = state.entries.filter(e => {
      const p = e.password
      return p.length < 8 || !/[0-9]/.test(p) || !/[A-Za-z]/.test(p)
    }).length

    const ninetyDays = 90 * 24 * 60 * 60 * 1000
    const oldPasswords = state.entries.filter(e => Date.now() - e.updatedAt > ninetyDays).length

    const duplicatePasswords = (() => {
      const map = new Map<string, number>()
      state.entries.forEach(e => {
        map.set(e.password, (map.get(e.password) || 0) + 1)
      })
      return [...map.values()].filter(count => count > 1).length
    })()

    return {
      totalPasswords,
      favoriteCount,
      weakPasswords,
      oldPasswords,
      duplicatePasswords
    }
  }

  const getVaultData = () => ({
    entries: state.entries,
    notes: state.notes,
    version: 1,
    lastModified: Date.now()
  })

  const importEntries = async (newEntries: PasswordEntry[], merge = true) => {
    try {
      setState(prev => ({
        ...prev,
        entries: merge ? [...prev.entries, ...newEntries] : newEntries
      }))
      return true
    } catch {
      return false
    }
  }

  return (
    <VaultContext.Provider value={{
      state,
      entries: state.entries,
      notes: state.notes,
      filteredEntries,
      initializeVault,
      unlockVault,
      lockVault,
      addEntry,
      updateEntry,
      deleteEntry,
      setSearchQuery,
      setSelectedCategory,
      setSortBy,
      setSortOrder,
      toggleFavorite,
      getEntryById,
      addNote,
      updateNote,
      deleteNote,
      toggleNotePin,
      getNoteById,
      markAsCompromised,
      isInitialized,
      getVaultData,
      importEntries,
      getVaultStats,
    }}>
      {children}
    </VaultContext.Provider>
  )
}