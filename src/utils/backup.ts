import { BackupFile, VaultData, AppSettings } from '../types'
import { encryptVault, decryptVault, createCryptoKeys, } from './crypto'
import { getStorageItem, STORAGE_KEYS } from './storage'

const BACKUP_VERSION = 1

export async function createBackup(
  vaultData: VaultData,
  masterPassword: string,
  includeSettings: boolean = true
): Promise<BackupFile> {
  const cryptoKeys = await createCryptoKeys(masterPassword)
  const encryptedVault = await encryptVault(vaultData, cryptoKeys)

  let settings: AppSettings | undefined

  if (includeSettings) {
    settings = await getStorageItem<AppSettings>(STORAGE_KEYS.SETTINGS) || undefined
  }

  const backup: BackupFile = {
    type: 'aegispass_backup',
    version: BACKUP_VERSION,
    createdAt: Date.now(),
    vault: encryptedVault,
    settings,
  }

  return backup
}

export function downloadBackup(backup: BackupFile, filename?: string): void {
  const json = JSON.stringify(backup, null, 2)
  const blob = new Blob([json], { type: 'application/json' })
  const url = URL.createObjectURL(blob)

  const date = new Date().toISOString().split('T')[0]
  const defaultFilename = `aegispass-backup-${date}.json`

  const a = document.createElement('a')
  a.href = url
  a.download = filename || defaultFilename
  document.body.appendChild(a)
  a.click()
  document.body.removeChild(a)
  URL.revokeObjectURL(url)
}

export async function exportVault(
  vaultData: VaultData,
  masterPassword: string,
  includeSettings: boolean = true
): Promise<void> {
  const backup = await createBackup(vaultData, masterPassword, includeSettings)
  downloadBackup(backup)
}

export function parseBackupFile(fileContent: string): BackupFile {
  const data = JSON.parse(fileContent)

  if (data.type !== 'aegispass_backup') {
    throw new Error('Invalid backup file format')
  }

  if (!data.vault || !data.vault.iv || !data.vault.data || !data.vault.salt) {
    throw new Error('Backup file is corrupted or incomplete')
  }

  return data as BackupFile
}

export async function restoreBackup(
  backup: BackupFile,
  masterPassword: string
): Promise<{ vaultData: VaultData; settings?: AppSettings }> {
  const vaultData = await decryptVault(backup.vault, masterPassword)

  return {
    vaultData,
    settings: backup.settings,
  }
}

export async function importBackupFile(file: File): Promise<BackupFile> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()

    reader.onload = (event) => {
      try {
        const content = event.target?.result as string
        const backup = parseBackupFile(content)
        resolve(backup)
      } catch (error) {
        reject(error)
      }
    }

    reader.onerror = () => {
      reject(new Error('Failed to read backup file'))
    }

    reader.readAsText(file)
  })
}

export async function validateBackupPassword(
  backup: BackupFile,
  password: string
): Promise<boolean> {
  try {
    await decryptVault(backup.vault, password)
    return true
  } catch {
    return false
  }
}

export function formatBackupDate(timestamp: number): string {
  const date = new Date(timestamp)
  return date.toLocaleDateString(undefined, {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })
}

export function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
}

export async function createPlainTextExport(vaultData: VaultData): Promise<string> {
  let content = 'AegisPass Password Export\n'
  content += `Exported: ${new Date().toISOString()}\n`
  content += `Total Entries: ${vaultData.entries.length}\n`
  content += '='.repeat(50) + '\n\n'

  vaultData.entries.forEach((entry, index) => {
    content += `[${index + 1}] ${entry.title}\n`
    content += `-`.repeat(40) + '\n'
    content += `URL: ${entry.url || 'N/A'}\n`
    content += `Username: ${entry.username}\n`
    content += `Password: ${entry.password}\n`
    content += `Category: ${entry.category}\n`
    if (entry.notes) {
      content += `Notes: ${entry.notes}\n`
    }
    content += '\n'
  })

  return content
}

export async function createCSVExport(vaultData: VaultData): Promise<string> {
  const headers = ['title', 'url', 'username', 'password', 'category', 'notes', 'favorite']
  const rows = vaultData.entries.map(entry => [
    escapeCSV(entry.title),
    escapeCSV(entry.url),
    escapeCSV(entry.username),
    escapeCSV(entry.password),
    escapeCSV(entry.category),
    escapeCSV(entry.notes),
    entry.favorite ? 'true' : 'false',
  ])

  return [headers.join(','), ...rows.map(row => row.join(','))].join('\n')
}

function escapeCSV(value: string): string {
  if (value.includes(',') || value.includes('"') || value.includes('\n')) {
    return `"${value.replace(/"/g, '""')}"`
  }
  return value
}

export function downloadTextFile(content: string, filename: string, mimeType: string = 'text/plain'): void {
  const blob = new Blob([content], { type: mimeType })
  const url = URL.createObjectURL(blob)

  const a = document.createElement('a')
  a.href = url
  a.download = filename
  document.body.appendChild(a)
  a.click()
  document.body.removeChild(a)
  URL.revokeObjectURL(url)
}