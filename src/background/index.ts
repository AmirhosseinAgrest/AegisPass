import { Message, PasswordEntry, TabInfo } from '../types'
import { findMatchingCredentials, extractDomain } from '../utils/messaging'

let cachedCredentials: PasswordEntry[] = []

chrome.runtime.onInstalled.addListener((details) => {
  if (details.reason === 'install') {
    chrome.storage.local.set({
      aegispass_is_setup: false,
      aegispass_theme: 'system',
    })
  }
})

async function getDecryptedEntries(): Promise<PasswordEntry[]> {
  return cachedCredentials
}

async function getCurrentTab(): Promise<chrome.tabs.Tab | null> {
  const tabs = await chrome.tabs.query({ active: true, currentWindow: true })
  return tabs[0] || null
}

chrome.runtime.onMessage.addListener((message: Message, sender, sendResponse) => {
  handleMessage(message, sender).then(sendResponse).catch((error) => {
    console.error('Message handling error:', error)
    sendResponse({ error: error.message })
  })
  return true
})

async function handleMessage(message: Message, _sender: chrome.runtime.MessageSender): Promise<unknown> {
  switch (message.type) {
    case 'GET_ACTIVE_TAB': {
      const tab = await getCurrentTab()
      if (tab) {
        return { url: tab.url, title: tab.title }
      }
      return { url: null, title: null }
    }

    case 'GET_CURRENT_TAB_INFO': {
      const tab = await getCurrentTab()
      if (tab && tab.url) {
        const tabInfo: TabInfo = {
          url: tab.url,
          domain: extractDomain(tab.url),
          title: tab.title || null
        }
        return tabInfo
      }
      return { url: null, domain: null, title: null }
    }

    case 'COPY_TO_CLIPBOARD': {
      const payload = message.payload as { text: string }
      try {
        await navigator.clipboard.writeText(payload.text)
        return { success: true }
      } catch {
        return { success: false }
      }
    }

    case 'GET_CREDENTIALS_FOR_URL': {
      const payload = message.payload as { url: string }
      const entries = await getDecryptedEntries()
      const matches = findMatchingCredentials(payload.url, entries)
      return matches
    }

    case 'AUTOFILL_CREDENTIALS': {
      const payload = message.payload as { credential: { username: string; password: string }; tabId?: number }
      const tab = await getCurrentTab()
      if (tab && tab.id) {
        try {
          await chrome.tabs.sendMessage(tab.id, {
            type: 'PERFORM_AUTOFILL',
            payload: payload.credential
          })
          return { success: true }
        } catch {
          return { success: false }
        }
      }
      return { success: false }
    }

    case 'SAVE_CREDENTIALS': {
      const payload = message.payload as { entries: PasswordEntry[] }
      cachedCredentials = payload.entries
      return { success: true }
    }

    case 'DETECT_LOGIN_FORMS': {
      const tab = await getCurrentTab()
      if (tab && tab.id) {
        try {
          const response = await chrome.tabs.sendMessage(tab.id, { type: 'DETECT_LOGIN_FORMS' })
          return response
        } catch {
          return { forms: [] }
        }
      }
      return { forms: [] }
    }

    default:
      return { error: 'Unknown message type' }
  }
}

chrome.tabs.onUpdated.addListener(async (tabId, changeInfo, tab) => {
  if (changeInfo.status === 'complete' && tab.url) {
    try {
      await chrome.tabs.sendMessage(tabId, { type: 'DETECT_LOGIN_FORMS' })
    } catch {
    }
  }
})

export {}