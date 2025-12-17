import { EncryptedVault, VaultData, CryptoKeys } from '../types'

const PBKDF2_ITERATIONS = 600000
const SALT_LENGTH = 32
const IV_LENGTH = 12
const VAULT_VERSION = 1

function arrayBufferToBase64(buffer: ArrayBuffer): string {
  const bytes = new Uint8Array(buffer)
  let binary = ''
  for (let i = 0; i < bytes.byteLength; i++) {
    binary += String.fromCharCode(bytes[i])
  }
  return btoa(binary)
}

function base64ToArrayBuffer(base64: string): ArrayBuffer {
  const binary = atob(base64)
  const bytes = new Uint8Array(binary.length)
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i)
  }
  return bytes.buffer
}

function generateSalt(): Uint8Array {
  return crypto.getRandomValues(new Uint8Array(SALT_LENGTH))
}

function generateIV(): Uint8Array {
  return crypto.getRandomValues(new Uint8Array(IV_LENGTH))
}

async function deriveKey(password: string, salt: Uint8Array): Promise<CryptoKey> {
  const encoder = new TextEncoder()
  const passwordBuffer = encoder.encode(password)

  const keyMaterial = await crypto.subtle.importKey(
    'raw',
    passwordBuffer,
    'PBKDF2',
    false,
    ['deriveBits', 'deriveKey']
  )

  const derivedKey = await crypto.subtle.deriveKey(
    {
      name: 'PBKDF2',
      salt: new Uint8Array(salt),
      iterations: PBKDF2_ITERATIONS,
      hash: 'SHA-256'
    },
    keyMaterial,
    { name: 'AES-GCM', length: 256 },
    false,
    ['encrypt', 'decrypt']
  )

  return derivedKey
}

export async function generateMasterPasswordHash(password: string): Promise<string> {
  const encoder = new TextEncoder()
  const data = encoder.encode(password + 'aegispass_verification')
  const hashBuffer = await crypto.subtle.digest('SHA-256', data)
  return arrayBufferToBase64(hashBuffer)
}

export async function verifyMasterPassword(password: string, storedHash: string): Promise<boolean> {
  const hash = await generateMasterPasswordHash(password)
  return hash === storedHash
}

export async function createCryptoKeys(password: string, existingSalt?: Uint8Array): Promise<CryptoKeys> {
  const salt = existingSalt || generateSalt()
  const encryptionKey = await deriveKey(password, salt)
  return { encryptionKey, salt }
}

export async function encryptVault(vaultData: VaultData, cryptoKeys: CryptoKeys): Promise<EncryptedVault> {
  const encoder = new TextEncoder()
  const dataString = JSON.stringify(vaultData)
  const dataBuffer = encoder.encode(dataString)

  const iv = generateIV()

  const encryptedBuffer = await crypto.subtle.encrypt(
    {
      name: 'AES-GCM',
      iv: new Uint8Array(iv)
    },
    cryptoKeys.encryptionKey,
    dataBuffer
  )

  return {
    iv: arrayBufferToBase64(iv.slice(0).buffer),
    data: arrayBufferToBase64(encryptedBuffer),
    salt: arrayBufferToBase64(cryptoKeys.salt.slice(0).buffer),
    version: VAULT_VERSION,
    timestamp: Date.now()
  }
}

export async function decryptVault(encryptedVault: EncryptedVault, password: string): Promise<VaultData> {
  const salt = new Uint8Array(base64ToArrayBuffer(encryptedVault.salt))
  const iv = new Uint8Array(base64ToArrayBuffer(encryptedVault.iv))
  const encryptedData = base64ToArrayBuffer(encryptedVault.data)

  const cryptoKeys = await createCryptoKeys(password, salt)

  const decryptedBuffer = await crypto.subtle.decrypt(
    {
      name: 'AES-GCM',
      iv: iv
    },
    cryptoKeys.encryptionKey,
    encryptedData
  )

  const decoder = new TextDecoder()
  const dataString = decoder.decode(decryptedBuffer)
  return JSON.parse(dataString)
}

export async function encryptSingleValue(value: string, cryptoKeys: CryptoKeys): Promise<string> {
  const encoder = new TextEncoder()
  const dataBuffer = encoder.encode(value)
  const iv = generateIV()

  const encryptedBuffer = await crypto.subtle.encrypt(
    {
      name: 'AES-GCM',
      iv: new Uint8Array(iv)
    },
    cryptoKeys.encryptionKey,
    dataBuffer
  )

  const combined = new Uint8Array(iv.length + encryptedBuffer.byteLength)
  combined.set(iv, 0)
  combined.set(new Uint8Array(encryptedBuffer), iv.length)

  return arrayBufferToBase64(combined.buffer)
}

export async function decryptSingleValue(encryptedValue: string, cryptoKeys: CryptoKeys): Promise<string> {
  const combined = new Uint8Array(base64ToArrayBuffer(encryptedValue))
  const iv = combined.slice(0, IV_LENGTH)
  const encryptedData = combined.slice(IV_LENGTH)

  const decryptedBuffer = await crypto.subtle.decrypt(
    {
      name: 'AES-GCM',
      iv: iv
    },
    cryptoKeys.encryptionKey,
    encryptedData
  )

  const decoder = new TextDecoder()
  return decoder.decode(decryptedBuffer)
}

export function generateSecureId(): string {
  const array = new Uint8Array(16)
  crypto.getRandomValues(array)
  return Array.from(array, byte => byte.toString(16).padStart(2, '0')).join('')
}

export function createEmptyVault(): VaultData {
  return {
    entries: [],
    notes: [],
    version: VAULT_VERSION,
    lastModified: Date.now()
  }
}

export { arrayBufferToBase64, base64ToArrayBuffer }