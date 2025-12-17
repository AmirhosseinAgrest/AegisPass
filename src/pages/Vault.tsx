import { useState, useMemo, useEffect } from 'react'
import { PasswordEntry, Category, TabInfo, AutofillCredential } from '../types'
import { useVault } from '../hooks/useVault'
import { useToast } from '../hooks/useToast'
import { Button } from '../components/common/Button'
import { Modal } from '../components/common/Modal'
import { SearchBar } from '../components/vault/SearchBar'
import { CategoryFilter } from '../components/vault/CategoryFilter'
import { PasswordCard } from '../components/vault/PasswordCard'
import { PasswordForm } from '../components/vault/PasswordForm'
import { EmptyState } from '../components/vault/EmptyState'
import { AutofillPanel } from '../components/autofill/AutofillPanel'
import { PlusIcon, TrashIcon, KeyIcon, GlobeIcon } from '../components/icons/Icons'
import { extractDomain, findMatchingCredentials } from '../utils/messaging'

export function Vault() {
  const {
    state,
    filteredEntries,
    entries,
    addEntry,
    updateEntry,
    deleteEntry,
    setSearchQuery,
    setSelectedCategory,
    toggleFavorite
  } = useVault()

  const { addToast } = useToast()

  const [isFormOpen, setIsFormOpen] = useState(false)
  const [editingEntry, setEditingEntry] = useState<PasswordEntry | null>(null)
  const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null)
  const [showAutofillPanel, setShowAutofillPanel] = useState(false)
  const [tabInfo, setTabInfo] = useState<TabInfo>({ url: null, domain: null, title: null })
  const [matchingCount, setMatchingCount] = useState(0)

  useEffect(() => {
    loadTabInfo()
  }, [])

  useEffect(() => {
    if (tabInfo.url && entries.length > 0) {
      const matches = findMatchingCredentials(tabInfo.url, entries)
      setMatchingCount(matches.length)
    }
  }, [tabInfo.url, entries])

  const loadTabInfo = async () => {
    try {
      const tabs = await chrome.tabs.query({ active: true, currentWindow: true })
      if (tabs[0]?.url) {
        setTabInfo({
          url: tabs[0].url,
          domain: extractDomain(tabs[0].url),
          title: tabs[0].title || null
        })
      }
    } catch {
    }
  }

  const categoryCounts = useMemo(() => {
    const counts: Record<Category, number> = {
      all: entries.length,
      social: 0,
      work: 0,
      banking: 0,
      shopping: 0,
      entertainment: 0,
      other: 0
    }

    entries.forEach(entry => {
      counts[entry.category]++
    })

    return counts
  }, [entries])

  const handleAdd = () => {
    setEditingEntry(null)
    setIsFormOpen(true)
  }

  const handleEdit = (entry: PasswordEntry) => {
    setEditingEntry(entry)
    setIsFormOpen(true)
  }

  const handleSave = async (data: Omit<PasswordEntry, 'id' | 'createdAt' | 'updatedAt'>) => {
    if (editingEntry) {
      const success = await updateEntry(editingEntry.id, data)
      if (success) {
        addToast({ type: 'success', message: 'Password updated successfully!' })
      } else {
        addToast({ type: 'error', message: 'Failed to update password' })
      }
    } else {
      const success = await addEntry(data)
      if (success) {
        addToast({ type: 'success', message: 'Password added successfully!' })
      } else {
        addToast({ type: 'error', message: 'Failed to add password' })
      }
    }
    setIsFormOpen(false)
  }

  const handleDelete = async () => {
    if (!deleteConfirmId) return

    const success = await deleteEntry(deleteConfirmId)
    if (success) {
      addToast({ type: 'success', message: 'Password deleted' })
    } else {
      addToast({ type: 'error', message: 'Failed to delete password' })
    }
    setDeleteConfirmId(null)
  }

  const handleAutofill = async (entry: PasswordEntry) => {
    try {
      const tabs = await chrome.tabs.query({ active: true, currentWindow: true })
      if (tabs[0]?.id) {
        const credential: AutofillCredential = {
          id: entry.id,
          title: entry.title,
          username: entry.username,
          password: entry.password,
          url: entry.url
        }

        const response = await chrome.tabs.sendMessage(tabs[0].id, {
          type: 'PERFORM_AUTOFILL',
          payload: credential
        })

        if (response?.success) {
          addToast({
            type: 'success',
            message: 'Credentials filled!',
            duration: 2000
          })
          window.close()
        } else {
          addToast({
            type: 'error',
            message: 'Could not fill credentials',
            duration: 3000
          })
        }
      }
    } catch {
      addToast({
        type: 'error',
        message: 'Failed to autofill',
        duration: 3000
      })
    }
  }

  const hasFilters = state.searchQuery !== '' || state.selectedCategory !== 'all'

  if (showAutofillPanel) {
    return (
      <AutofillPanel
        tabInfo={tabInfo}
        onBack={() => setShowAutofillPanel(false)}
      />
    )
  }

  return (
    <div className="flex flex-col h-full animate-fade-in">
      <div className="p-4 space-y-4 border-b border-dark-100 dark:border-dark-700 bg-white/50 dark:bg-dark-800/50 backdrop-blur-xl">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-bold text-dark-900 dark:text-dark-100">
            Your Vault
          </h2>
          <div className="flex gap-2">
            {tabInfo.domain && matchingCount > 0 && (
              <Button 
                size="sm" 
                variant="secondary"
                icon={<KeyIcon size={16} />} 
                onClick={() => setShowAutofillPanel(true)}
              >
                Fill ({matchingCount})
              </Button>
            )}
            <Button size="sm" icon={<PlusIcon size={16} />} onClick={handleAdd}>
              Add
            </Button>
          </div>
        </div>

        {tabInfo.domain && (
          <div className="flex items-center gap-2 p-2 bg-primary-50 dark:bg-primary-900/20 rounded-xl">
            <GlobeIcon size={16} className="text-primary-500" />
            <span className="text-xs text-primary-700 dark:text-primary-300 truncate flex-1">
              {tabInfo.domain}
            </span>
            {matchingCount > 0 && (
              <span className="text-xs font-medium text-primary-500 bg-primary-100 dark:bg-primary-900/40 px-2 py-0.5 rounded-full">
                {matchingCount} match{matchingCount !== 1 ? 'es' : ''}
              </span>
            )}
          </div>
        )}

        <SearchBar
          value={state.searchQuery}
          onChange={setSearchQuery}
        />

        <CategoryFilter
          selected={state.selectedCategory}
          onChange={setSelectedCategory}
          counts={categoryCounts}
        />
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-3">
        {filteredEntries.length === 0 ? (
          <EmptyState onAdd={handleAdd} hasFilters={hasFilters} />
        ) : (
          filteredEntries.map((entry) => (
            <PasswordCard
              key={entry.id}
              entry={entry}
              onEdit={handleEdit}
              onDelete={(id) => setDeleteConfirmId(id)}
              onToggleFavorite={toggleFavorite}
              onAutofill={handleAutofill}
              showAutofill={!!tabInfo.domain}
            />
          ))
        )}
      </div>

      <PasswordForm
        isOpen={isFormOpen}
        onClose={() => setIsFormOpen(false)}
        onSave={handleSave}
        entry={editingEntry}
      />

      <Modal
        isOpen={!!deleteConfirmId}
        onClose={() => setDeleteConfirmId(null)}
        title="Delete Password"
        size="sm"
      >
        <div className="space-y-4">
          <p className="text-sm text-dark-600 dark:text-dark-300">
            Are you sure you want to delete this password? This action cannot be undone.
          </p>
          <div className="flex gap-3">
            <Button
              variant="secondary"
              className="flex-1"
              onClick={() => setDeleteConfirmId(null)}
            >
              Cancel
            </Button>
            <Button
              variant="danger"
              className="flex-1"
              icon={<TrashIcon size={16} />}
              onClick={handleDelete}
            >
              Delete
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  )
}