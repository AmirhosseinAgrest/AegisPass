import { Message, TabInfo, PasswordEntry, AutofillCredential } from '../types'

export function sendMessageToBackground<T = unknown>(message: Message): Promise<T> {
  return new Promise((resolve, reject) => {
    if (typeof chrome !== 'undefined' && chrome.runtime) {
      chrome.runtime.sendMessage(message, (response) => {
        if (chrome.runtime.lastError) {
          reject(chrome.runtime.lastError)
        } else {
          resolve(response)
        }
      })
    } else {
      reject(new Error('Chrome runtime not available'))
    }
  })
}

export function sendMessageToTab<T = unknown>(tabId: number, message: Message): Promise<T> {
  return new Promise((resolve, reject) => {
    if (typeof chrome !== 'undefined' && chrome.tabs) {
      chrome.tabs.sendMessage(tabId, message, (response) => {
        if (chrome.runtime.lastError) {
          reject(chrome.runtime.lastError)
        } else {
          resolve(response)
        }
      })
    } else {
      reject(new Error('Chrome tabs not available'))
    }
  })
}

export async function getCurrentTabInfo(): Promise<TabInfo> {
  return sendMessageToBackground<TabInfo>({ type: 'GET_CURRENT_TAB_INFO' })
}

export async function getCredentialsForUrl(url: string): Promise<AutofillCredential[]> {
  return sendMessageToBackground<AutofillCredential[]>({
    type: 'GET_CREDENTIALS_FOR_URL',
    payload: { url }
  })
}

export async function requestAutofill(tabId: number, credential: AutofillCredential): Promise<boolean> {
  return sendMessageToTab<boolean>(tabId, {
    type: 'PERFORM_AUTOFILL',
    payload: credential
  })
}

export function extractDomain(url: string): string | null {
  try {
    const urlObj = new URL(url)
    return urlObj.hostname
  } catch {
    return null
  }
}

export function matchUrlToEntry(url: string, entry: PasswordEntry): number {
  if (!url || !entry.url) return 0

  const urlDomain = extractDomain(url)
  const entryDomain = extractDomain(entry.url)

  if (!urlDomain || !entryDomain) return 0

  if (url === entry.url) return 100

  if (urlDomain === entryDomain) return 80

  const urlParts = urlDomain.split('.')
  const entryParts = entryDomain.split('.')

  const urlBase = urlParts.slice(-2).join('.')
  const entryBase = entryParts.slice(-2).join('.')

  if (urlBase === entryBase) return 60

  if (urlDomain.includes(entryDomain) || entryDomain.includes(urlDomain)) return 40

  return 0
}

export function findMatchingCredentials(url: string, entries: PasswordEntry[]): AutofillCredential[] {
  const matches: { entry: PasswordEntry; score: number }[] = []

  entries.forEach(entry => {
    const score = matchUrlToEntry(url, entry)
    if (score > 0) {
      matches.push({ entry, score })
    }
  })

  matches.sort((a, b) => b.score - a.score)

  return matches.map(m => ({
    id: m.entry.id,
    title: m.entry.title,
    username: m.entry.username,
    password: m.entry.password,
    url: m.entry.url,
    favicon: m.entry.favicon
  }))
}