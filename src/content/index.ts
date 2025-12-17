import { Message, AutofillCredential } from '../types'
import { detectLoginForms, getLoginFormInfo } from './detector'
import { autofillForm } from './autofill'
import { showAutofillIcon, hideAutofillIcons, showCredentialPopup, injectStyles } from './ui'

let isInitialized = false

function initialize(): void {
  if (isInitialized) return
  isInitialized = true

  injectStyles()
  setupFormDetection()
  setupMessageListener()

  setTimeout(() => {
    scanForLoginForms()
  }, 500)
}

function setupFormDetection(): void {
  const observer = new MutationObserver((mutations) => {
    let shouldRescan = false

    mutations.forEach((mutation) => {
      if (mutation.type === 'childList' && mutation.addedNodes.length > 0) {
        mutation.addedNodes.forEach((node) => {
          if (node instanceof HTMLElement) {
            if (
              node.tagName === 'FORM' ||
              node.tagName === 'INPUT' ||
              node.querySelector('input')
            ) {
              shouldRescan = true
            }
          }
        })
      }
    })

    if (shouldRescan) {
      debounce(scanForLoginForms, 300)()
    }
  })

  observer.observe(document.body, {
    childList: true,
    subtree: true
  })

  window.addEventListener('focus', () => {
    scanForLoginForms()
  })
}

function debounce<T extends (...args: unknown[]) => void>(func: T, wait: number): T {
  let timeout: ReturnType<typeof setTimeout> | null = null

  return ((...args: unknown[]) => {
    if (timeout) clearTimeout(timeout)
    timeout = setTimeout(() => func(...args), wait)
  }) as T
}

function scanForLoginForms(): void {
  hideAutofillIcons()

  const forms = detectLoginForms()

  forms.forEach((form) => {
    if (form.passwordField) {
      const field = form.passwordField.element
      showAutofillIcon(field, () => requestCredentials(field))
    }

    if (form.usernameField) {
      const field = form.usernameField.element
      showAutofillIcon(field, () => requestCredentials(field))
    }
  })
}

async function requestCredentials(anchorElement: HTMLElement): Promise<void> {
  try {
    const response = await chrome.runtime.sendMessage({
      type: 'GET_CREDENTIALS_FOR_URL',
      payload: { url: window.location.href }
    })

    if (response && Array.isArray(response)) {
      showCredentialPopup(anchorElement, response, handleCredentialSelect)
    } else {
      showCredentialPopup(anchorElement, [], handleCredentialSelect)
    }
  } catch {
    showCredentialPopup(anchorElement, [], handleCredentialSelect)
  }
}

function handleCredentialSelect(credential: AutofillCredential): void {
  const success = autofillForm(credential)

  if (success) {
    showNotification('Credentials filled successfully!')
  } else {
    showNotification('Could not fill credentials')
  }
}

function showNotification(message: string): void {
  const existing = document.querySelector('.aegispass-notification')
  if (existing) existing.remove()

  const notification = document.createElement('div')
  notification.className = 'aegispass-notification'
  notification.textContent = message

  document.body.appendChild(notification)

  setTimeout(() => {
    notification.style.opacity = '0'
    notification.style.transform = 'translateY(20px)'
    setTimeout(() => notification.remove(), 300)
  }, 2000)
}

function setupMessageListener(): void {
  chrome.runtime.onMessage.addListener((message: Message, _sender, sendResponse) => {
    switch (message.type) {
      case 'DETECT_LOGIN_FORMS': {
        const info = getLoginFormInfo()
        sendResponse(info)
        break
      }

      case 'PERFORM_AUTOFILL': {
        const credential = message.payload as AutofillCredential
        const success = autofillForm(credential)
        sendResponse({ success })

        if (success) {
          showNotification('Credentials filled!')
        }
        break
      }

      default:
        sendResponse({ error: 'Unknown message type' })
    }

    return true
  })
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initialize)
} else {
  initialize()
}

export {}