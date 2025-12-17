export type Theme = 'light' | 'dark' | 'system'

export type Page = 'generator' | 'vault' | 'settings' | 'lock' | 'setup' | 'autofill' | 'health' | 'notes'

export type Category = 'all' | 'social' | 'work' | 'banking' | 'shopping' | 'entertainment' | 'other'

export interface PasswordEntry {
  id: string
  title: string
  username: string
  password: string
  url: string
  category: Exclude<Category, 'all'>
  notes: string
  createdAt: number
  updatedAt: number
  favicon?: string
  favorite: boolean
  compromised?: boolean
}
export interface SecureNote {
  id: string
  title: string
  content: string
  color: NoteColor
  pinned: boolean
  createdAt: number
  updatedAt: number
}

export type NoteColor = 'default' | 'red' | 'orange' | 'yellow' | 'green' | 'blue' | 'purple' | 'pink'

export interface GeneratorSettings {
  length: number
  lowercase: boolean
  uppercase: boolean
  numbers: boolean
  symbols: boolean
  avoidAmbiguous: boolean
  pronounceable: boolean
  passphraseMode: boolean
  passphraseLength: number
  passphraseSeparator: string
  passphraseCapitalize: boolean
  passphraseIncludeNumber: boolean
}
export type Language = 'en' | 'de' | 'fr' | 'es' | 'pt' | 'ja' | 'zh'

export const LANGUAGES: { id: Language; label: string; native: string }[] = [
  { id: 'en', label: 'English', native: 'English' },
  { id: 'de', label: 'German', native: 'Deutsch' },
  { id: 'fr', label: 'French', native: 'Français' },
  { id: 'es', label: 'Spanish', native: 'Español' },
  { id: 'pt', label: 'Portuguese', native: 'Português' },
  { id: 'ja', label: 'Japanese', native: '日本語' },
  { id: 'zh', label: 'Chinese', native: '中文' }
]

export interface AppSettings {
  theme: Theme
  language: Language
  generator: GeneratorSettings
  security: SecuritySettings
}

export interface SecuritySettings {
  autoLockEnabled: boolean
  autoLockTimeout: number
  clearClipboardEnabled: boolean
  clipboardTimeout: number
  showPasswordStrength: boolean
  requirePasswordForExport: boolean
}

export interface VaultData {
  entries: PasswordEntry[]
  notes: SecureNote[]
  version: number
  lastModified: number
}

export interface EncryptedVault {
  iv: string
  data: string
  salt: string
  version: number
  timestamp: number
}

export interface ToastMessage {
  id: string
  type: 'success' | 'error' | 'warning' | 'info'
  message: string
  duration?: number
}

export interface AppState {
  isLocked: boolean
  isSetup: boolean
  currentPage: Page
  masterPasswordHash: string | null
  lastActivity: number
  currentUrl: string | null
  currentDomain: string | null
  settings: AppSettings
}

export type StrengthLevel = 'very-weak' | 'weak' | 'fair' | 'strong' | 'very-strong'

export interface StrengthResult {
  score: number
  level: StrengthLevel
  entropy: number
  crackTime: string
  crackTimeSeconds: number
  feedback: string[]
  patterns: PatternMatch[]
}

export interface PatternMatch {
  type: 'dictionary' | 'sequence' | 'repeat' | 'keyboard' | 'date' | 'common'
  value: string
  penalty: number
}

export interface GeneratorState {
  password: string
  settings: GeneratorSettings
  strength: StrengthResult | null
  copied: boolean
  history: string[]
}

export interface VaultState {
  entries: PasswordEntry[]
  notes: SecureNote[]
  isLoading: boolean
  searchQuery: string
  selectedCategory: Category
  sortBy: 'title' | 'date' | 'category'
  sortOrder: 'asc' | 'desc'
}

export interface CryptoKeys {
  encryptionKey: CryptoKey
  salt: Uint8Array
}

export const CATEGORIES: { id: Exclude<Category, 'all'>; label: string; color: string }[] = [
  { id: 'social', label: 'Social', color: 'bg-blue-500' },
  { id: 'work', label: 'Work', color: 'bg-purple-500' },
  { id: 'banking', label: 'Banking', color: 'bg-green-500' },
  { id: 'shopping', label: 'Shopping', color: 'bg-orange-500' },
  { id: 'entertainment', label: 'Entertainment', color: 'bg-pink-500' },
  { id: 'other', label: 'Other', color: 'bg-gray-500' },
]

export const NOTE_COLORS: { id: NoteColor; label: string; bg: string; border: string }[] = [
  { id: 'default', label: 'Default', bg: 'bg-white dark:bg-dark-800', border: 'border-dark-200 dark:border-dark-700' },
  { id: 'red', label: 'Red', bg: 'bg-red-50 dark:bg-red-900/20', border: 'border-red-200 dark:border-red-800' },
  { id: 'orange', label: 'Orange', bg: 'bg-orange-50 dark:bg-orange-900/20', border: 'border-orange-200 dark:border-orange-800' },
  { id: 'yellow', label: 'Yellow', bg: 'bg-yellow-50 dark:bg-yellow-900/20', border: 'border-yellow-200 dark:border-yellow-800' },
  { id: 'green', label: 'Green', bg: 'bg-green-50 dark:bg-green-900/20', border: 'border-green-200 dark:border-green-800' },
  { id: 'blue', label: 'Blue', bg: 'bg-blue-50 dark:bg-blue-900/20', border: 'border-blue-200 dark:border-blue-800' },
  { id: 'purple', label: 'Purple', bg: 'bg-purple-50 dark:bg-purple-900/20', border: 'border-purple-200 dark:border-purple-800' },
  { id: 'pink', label: 'Pink', bg: 'bg-pink-50 dark:bg-pink-900/20', border: 'border-pink-200 dark:border-pink-800' },
]

export function getCategoryInfo(category: Exclude<Category, 'all'>) {
  return CATEGORIES.find(c => c.id === category) || CATEGORIES[5]
}

export function getNoteColorInfo(color: NoteColor) {
  return NOTE_COLORS.find(c => c.id === color) || NOTE_COLORS[0]
}

export interface DetectedField {
  element: HTMLInputElement
  type: 'username' | 'password' | 'email'
  rect: DOMRect
  id: string
}

export interface LoginForm {
  id: string
  usernameField: DetectedField | null
  passwordField: DetectedField | null
  emailField: DetectedField | null
  formElement: HTMLFormElement | null
}

export interface AutofillCredential {
  id: string
  title: string
  username: string
  password: string
  url: string
  favicon?: string
}

export type MessageType =
  | 'GET_ACTIVE_TAB'
  | 'COPY_TO_CLIPBOARD'
  | 'GET_CREDENTIALS_FOR_URL'
  | 'AUTOFILL_CREDENTIALS'
  | 'DETECT_LOGIN_FORMS'
  | 'LOGIN_FORMS_DETECTED'
  | 'REQUEST_AUTOFILL'
  | 'PERFORM_AUTOFILL'
  | 'GET_CURRENT_TAB_INFO'
  | 'SAVE_CREDENTIALS'
  | 'CREDENTIALS_FILLED'
  | 'SHOW_AUTOFILL_POPUP'

export interface Message {
  type: MessageType
  payload?: unknown
}

export interface TabInfo {
  url: string | null
  domain: string | null
  title: string | null
}

export interface AutofillRequest {
  username: string
  password: string
  formId?: string
}

export interface CredentialMatch {
  entry: PasswordEntry
  score: number
  matchType: 'exact' | 'domain' | 'partial'
}

export interface PasswordHealthResult {
  totalPasswords: number
  weakPasswords: PasswordEntry[]
  reusedPasswords: Map<string, PasswordEntry[]>
  oldPasswords: PasswordEntry[]
  compromisedPasswords: PasswordEntry[]
  healthScore: number
  recommendations: string[]
}

export interface BreachCheckResult {
  isBreached: boolean
  breachCount: number
  error?: string
}

export type HealthIssueType = 'weak' | 'reused' | 'old' | 'compromised'

export interface HealthIssue {
  type: HealthIssueType
  entry: PasswordEntry
  details: string
  severity: 'high' | 'medium' | 'low'
}

export interface BackupFile {
  type: 'aegispass_backup'
  version: number
  createdAt: number
  vault: EncryptedVault
  settings?: AppSettings
}

export const AUTO_LOCK_OPTIONS = [
  { label: '1 min', value: 1 },
  { label: '5 min', value: 5 },
  { label: '10 min', value: 10 },
  { label: '30 min', value: 30 },
  { label: '1 hour', value: 60 },
]

export const CLIPBOARD_TIMEOUT_OPTIONS = [
  { label: '10s', value: 10 },
  { label: '30s', value: 30 },
  { label: '1 min', value: 60 },
  { label: '2 min', value: 120 },
]
