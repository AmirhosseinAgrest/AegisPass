import React, { useState, useRef } from 'react'
import { BackupFile } from '../../types'
import { useVault } from '../../hooks/useVault'
import { useApp } from '../../hooks/useApp'
import { useToast } from '../../hooks/useToast'
import { Card } from '../common/Card'
import { Button } from '../common/Button'
import { Modal } from '../common/Modal'
import { Input } from '../common/Input'
import { DownloadIcon, UploadIcon, AlertIcon, CheckIcon } from '../icons/Icons'
import { exportVault, importBackupFile, restoreBackup, validateBackupPassword, formatBackupDate, createCSVExport, downloadTextFile } from '../../utils/backup'

export function BackupRestore() {
  const { getVaultData, importEntries } = useVault()
  const { state, getMasterPasswordHash } = useApp()
  const { addToast } = useToast()
  const fileInputRef = useRef<HTMLInputElement>(null)

  const [isExporting, setIsExporting] = useState(false)
  const [isImporting, setIsImporting] = useState(false)
  const [showExportModal, setShowExportModal] = useState(false)
  const [showImportModal, setShowImportModal] = useState(false)
  const [exportPassword, setExportPassword] = useState('')
  const [importPassword, setImportPassword] = useState('')
  const [pendingBackup, setPendingBackup] = useState<BackupFile | null>(null)
  const [mergeEntries, setMergeEntries] = useState(true)

  const handleExport = async () => {
    const vaultData = getVaultData()
    const masterPassword = getMasterPasswordHash()

    if (!vaultData) {
      addToast({ type: 'error', message: 'No vault data to export' })
      return
    }

    if (state.settings.security.requirePasswordForExport) {
      setShowExportModal(true)
      return
    }

    if (!masterPassword) {
      addToast({ type: 'error', message: 'Session expired. Please unlock again.' })
      return
    }

    setIsExporting(true)
    try {
      await exportVault(vaultData, masterPassword, true)
      addToast({ type: 'success', message: 'Backup exported successfully!' })
    } catch {
      addToast({ type: 'error', message: 'Failed to export backup' })
    } finally {
      setIsExporting(false)
    }
  }

  const handleExportWithPassword = async () => {
    const vaultData = getVaultData()
    const masterPassword = getMasterPasswordHash()

    if (!vaultData || !masterPassword) {
      addToast({ type: 'error', message: 'No vault data available' })
      return
    }

    if (exportPassword !== masterPassword) {
      addToast({ type: 'error', message: 'Incorrect password' })
      return
    }

    setIsExporting(true)
    try {
      await exportVault(vaultData, masterPassword, true)
      addToast({ type: 'success', message: 'Backup exported successfully!' })
      setShowExportModal(false)
      setExportPassword('')
    } catch {
      addToast({ type: 'error', message: 'Failed to export backup' })
    } finally {
      setIsExporting(false)
    }
  }

  const handleExportCSV = async () => {
    const vaultData = getVaultData()
    if (!vaultData) {
      addToast({ type: 'error', message: 'No vault data to export' })
      return
    }

    try {
      const csv = await createCSVExport(vaultData)
      const date = new Date().toISOString().split('T')[0]
      downloadTextFile(csv, `aegispass-export-${date}.csv`, 'text/csv')
      addToast({ type: 'success', message: 'CSV exported successfully!' })
    } catch {
      addToast({ type: 'error', message: 'Failed to export CSV' })
    }
  }

  const handleImportClick = () => {
    fileInputRef.current?.click()
  }

  const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    try {
      const backup = await importBackupFile(file)
      setPendingBackup(backup)
      setShowImportModal(true)
    } catch (error) {
      addToast({ type: 'error', message: 'Invalid backup file' })
    }

    e.target.value = ''
  }

  const handleImportConfirm = async () => {
    if (!pendingBackup || !importPassword) return

    setIsImporting(true)
    try {
      const isValid = await validateBackupPassword(pendingBackup, importPassword)
      if (!isValid) {
        addToast({ type: 'error', message: 'Incorrect backup password' })
        setIsImporting(false)
        return
      }

      const { vaultData } = await restoreBackup(pendingBackup, importPassword)
      await importEntries(vaultData.entries, mergeEntries)

      addToast({
        type: 'success',
        message: `Successfully imported ${vaultData.entries.length} entries!`
      })

      setShowImportModal(false)
      setImportPassword('')
      setPendingBackup(null)
    } catch {
      addToast({ type: 'error', message: 'Failed to import backup' })
    } finally {
      setIsImporting(false)
    }
  }

  return (
    <>
      <Card>
        <h3 className="text-sm font-semibold text-dark-900 dark:text-dark-100 mb-4">
          Backup & Restore
        </h3>
        <div className="space-y-3">
          <div className="flex gap-2">
            <Button
              variant="secondary"
              className="flex-1"
              icon={<DownloadIcon size={16} />}
              onClick={handleExport}
              loading={isExporting}
            >
              Export
            </Button>
            <Button
              variant="secondary"
              className="flex-1"
              icon={<UploadIcon size={16} />}
              onClick={handleImportClick}
            >
              Import
            </Button>
          </div>
          <Button
            variant="ghost"
            className="w-full"
            onClick={handleExportCSV}
          >
            Export as CSV (Unencrypted)
          </Button>
        </div>

        <div className="mt-4 p-3 bg-amber-50 dark:bg-amber-900/20 rounded-xl">
          <div className="flex items-start gap-2">
            <AlertIcon size={16} className="text-amber-500 shrink-0 mt-0.5" />
            <p className="text-xs text-amber-700 dark:text-amber-300">
              Encrypted backups require your master password to restore.
              CSV exports are unencrypted and should be stored securely.
            </p>
          </div>
        </div>

        <input
          ref={fileInputRef}
          type="file"
          accept=".json"
          onChange={handleFileSelect}
          className="hidden"
        />
      </Card>

      <Modal
        isOpen={showExportModal}
        onClose={() => {
          setShowExportModal(false)
          setExportPassword('')
        }}
        title="Verify Password"
        size="sm"
      >
        <div className="space-y-4">
          <p className="text-sm text-dark-600 dark:text-dark-300">
            Enter your master password to export the backup.
          </p>
          <Input
            type="password"
            placeholder="Master password"
            value={exportPassword}
            onChange={(e) => setExportPassword(e.target.value)}
          />
          <div className="flex gap-3">
            <Button
              variant="secondary"
              className="flex-1"
              onClick={() => {
                setShowExportModal(false)
                setExportPassword('')
              }}
            >
              Cancel
            </Button>
            <Button
              className="flex-1"
              onClick={handleExportWithPassword}
              loading={isExporting}
              disabled={!exportPassword}
            >
              Export
            </Button>
          </div>
        </div>
      </Modal>

      <Modal
        isOpen={showImportModal}
        onClose={() => {
          setShowImportModal(false)
          setImportPassword('')
          setPendingBackup(null)
        }}
        title="Import Backup"
        size="sm"
      >
        <div className="space-y-4">
          {pendingBackup && (
            <div className="p-3 bg-dark-50 dark:bg-dark-700 rounded-xl">
              <p className="text-xs text-dark-500 dark:text-dark-400 mb-1">
                Backup created:
              </p>
              <p className="text-sm font-medium text-dark-900 dark:text-dark-100">
                {formatBackupDate(pendingBackup.createdAt)}
              </p>
            </div>
          )}

          <Input
            type="password"
            label="Backup Password"
            placeholder="Enter the backup's master password"
            value={importPassword}
            onChange={(e) => setImportPassword(e.target.value)}
          />

          <label className="flex items-center gap-3 cursor-pointer">
            <input
              type="checkbox"
              checked={mergeEntries}
              onChange={(e) => setMergeEntries(e.target.checked)}
              className="w-5 h-5 rounded-md border-dark-300 dark:border-dark-600 text-primary-500 focus:ring-primary-500"
            />
            <div>
              <span className="text-sm font-medium text-dark-700 dark:text-dark-200">
                Merge with existing entries
              </span>
              <p className="text-xs text-dark-500 dark:text-dark-400">
                Keep current entries and add new ones
              </p>
            </div>
          </label>

          <div className="flex gap-3">
            <Button
              variant="secondary"
              className="flex-1"
              onClick={() => {
                setShowImportModal(false)
                setImportPassword('')
                setPendingBackup(null)
              }}
            >
              Cancel
            </Button>
            <Button
              className="flex-1"
              onClick={handleImportConfirm}
              loading={isImporting}
              disabled={!importPassword}
              icon={<CheckIcon size={16} />}
            >
              Import
            </Button>
          </div>
        </div>
      </Modal>
    </>
  )
}