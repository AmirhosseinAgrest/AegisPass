import { useState } from 'react'
import { PasswordEntry } from '../types'
import { useVault } from '../hooks/useVault'
import { useApp } from '../hooks/useApp'
import { HealthDashboard } from '../components/health/HealthDashboard'
import { PasswordForm } from '../components/vault/PasswordForm'
import { Card } from '../components/common/Card'
import { ShieldIcon } from '../components/icons/Icons'

export function Health() {
  const { entries, updateEntry } = useVault()
  const { setCurrentPage } = useApp()
  const [editingEntry, setEditingEntry] = useState<PasswordEntry | null>(null)
  const [isFormOpen, setIsFormOpen] = useState(false)

  const handleEditEntry = (entry: PasswordEntry) => {
    setEditingEntry(entry)
    setIsFormOpen(true)
  }

  const handleSave = async (data: Omit<PasswordEntry, 'id' | 'createdAt' | 'updatedAt'>) => {
    if (editingEntry) {
      await updateEntry(editingEntry.id, data)
    }
    setIsFormOpen(false)
    setEditingEntry(null)
  }

  if (entries.length === 0) {
    return (
      <div className="p-4 animate-fade-in">
        <Card>
          <div className="text-center py-12">
            <div className="w-16 h-16 bg-primary-100 dark:bg-primary-900/30 rounded-2xl flex items-center justify-center mx-auto mb-4">
              <ShieldIcon size={32} className="text-primary-500" />
            </div>
            <h3 className="font-semibold text-dark-900 dark:text-dark-100 mb-2">
              No passwords to analyze
            </h3>
            <p className="text-sm text-dark-500 dark:text-dark-400 mb-4">
              Add passwords to your vault to see health analysis
            </p>
            <button
              onClick={() => setCurrentPage('vault')}
              className="text-sm font-medium text-primary-500 hover:text-primary-600"
            >
              Go to Vault →
            </button>
          </div>
        </Card>
      </div>
    )
  }

  return (
    <div className="p-4 animate-fade-in">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-lg font-bold text-dark-900 dark:text-dark-100">
          Password Health
        </h2>
      </div>

      <HealthDashboard entries={entries} onEditEntry={handleEditEntry} />

      <PasswordForm
        isOpen={isFormOpen}
        onClose={() => {
          setIsFormOpen(false)
          setEditingEntry(null)
        }}
        onSave={handleSave}
        entry={editingEntry}
      />
    </div>
  )
}