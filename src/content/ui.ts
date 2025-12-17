import { AutofillCredential } from '../types'

const ICON_SVG = `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <linearGradient id="aegisGrad" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" style="stop-color:#0ea5e9"/>
      <stop offset="100%" style="stop-color:#8b5cf6"/>
    </linearGradient>
  </defs>
  <rect width="24" height="24" rx="6" fill="url(#aegisGrad)"/>
  <path d="M12 5C9.79 5 8 6.79 8 9V11H7C6.45 11 6 11.45 6 12V18C6 18.55 6.45 19 7 19H17C17.55 19 18 18.55 18 18V12C18 11.45 17.55 11 17 11H16V9C16 6.79 14.21 5 12 5ZM9 9C9 7.34 10.34 6 12 6C13.66 6 15 7.34 15 9V11H9V9ZM12 14C12.55 14 13 14.45 13 15C13 15.55 12.55 16 12 16C11.45 16 11 15.55 11 15C11 14.45 11.45 14 12 14Z" fill="white"/>
</svg>`

const AEGIS_ICON_CLASS = 'aegispass-autofill-icon'
const AEGIS_POPUP_CLASS = 'aegispass-autofill-popup'

let activePopup: HTMLElement | null = null

function createAutofillIcon(field: HTMLInputElement): HTMLElement {
  const existingIcon = field.parentElement?.querySelector(`.${AEGIS_ICON_CLASS}`)
  if (existingIcon) {
    return existingIcon as HTMLElement
  }

  const icon = document.createElement('div')
  icon.className = AEGIS_ICON_CLASS
  icon.innerHTML = ICON_SVG
  icon.setAttribute('data-aegis-field-id', field.id || field.name || 'unknown')

  icon.style.cssText = `
    position: absolute;
    width: 24px;
    height: 24px;
    cursor: pointer;
    z-index: 2147483647;
    opacity: 0.8;
    transition: opacity 0.2s, transform 0.2s;
    border-radius: 4px;
  `

  icon.addEventListener('mouseenter', () => {
    icon.style.opacity = '1'
    icon.style.transform = 'scale(1.1)'
  })

  icon.addEventListener('mouseleave', () => {
    icon.style.opacity = '0.8'
    icon.style.transform = 'scale(1)'
  })

  return icon
}

function positionIcon(icon: HTMLElement, field: HTMLInputElement): void {
  const rect = field.getBoundingClientRect()
  const scrollX = window.scrollX
  const scrollY = window.scrollY

  icon.style.position = 'absolute'
  icon.style.top = `${rect.top + scrollY + (rect.height - 24) / 2}px`
  icon.style.left = `${rect.right + scrollX - 30}px`
}

export function showAutofillIcon(field: HTMLInputElement, onClick: () => void): void {
  const icon = createAutofillIcon(field)

  if (!document.body.contains(icon)) {
    document.body.appendChild(icon)
  }

  positionIcon(icon, field)

  icon.onclick = (e) => {
    e.preventDefault()
    e.stopPropagation()
    onClick()
  }
}

export function hideAutofillIcons(): void {
  document.querySelectorAll(`.${AEGIS_ICON_CLASS}`).forEach(icon => icon.remove())
}

export function showCredentialPopup(
  anchorElement: HTMLElement,
  credentials: AutofillCredential[],
  onSelect: (credential: AutofillCredential) => void
): void {
  hideCredentialPopup()

  const popup = document.createElement('div')
  popup.className = AEGIS_POPUP_CLASS

  popup.style.cssText = `
    position: absolute;
    z-index: 2147483647;
    background: white;
    border-radius: 12px;
    box-shadow: 0 10px 40px rgba(0, 0, 0, 0.15), 0 0 0 1px rgba(0, 0, 0, 0.05);
    min-width: 280px;
    max-width: 320px;
    max-height: 300px;
    overflow: hidden;
    font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
    animation: aegisSlideIn 0.2s ease-out;
  `

  const header = document.createElement('div')
  header.style.cssText = `
    padding: 12px 16px;
    background: linear-gradient(135deg, #0ea5e9, #8b5cf6);
    color: white;
    font-weight: 600;
    font-size: 13px;
    display: flex;
    align-items: center;
    gap: 8px;
  `
  header.innerHTML = `${ICON_SVG}<span>AegisPass</span>`
  popup.appendChild(header)

  const content = document.createElement('div')
  content.style.cssText = `
    max-height: 220px;
    overflow-y: auto;
  `

  if (credentials.length === 0) {
    const empty = document.createElement('div')
    empty.style.cssText = `
      padding: 20px;
      text-align: center;
      color: #64748b;
      font-size: 13px;
    `
    empty.textContent = 'No saved credentials for this site'
    content.appendChild(empty)
  } else {
    credentials.forEach((cred) => {
      const item = document.createElement('div')
      item.style.cssText = `
        padding: 12px 16px;
        cursor: pointer;
        transition: background 0.15s;
        border-bottom: 1px solid #f1f5f9;
        display: flex;
        align-items: center;
        gap: 12px;
      `

      item.addEventListener('mouseenter', () => {
        item.style.background = '#f8fafc'
      })

      item.addEventListener('mouseleave', () => {
        item.style.background = 'transparent'
      })

      const favicon = document.createElement('div')
      favicon.style.cssText = `
        width: 32px;
        height: 32px;
        border-radius: 8px;
        background: #f1f5f9;
        display: flex;
        align-items: center;
        justify-content: center;
        font-size: 14px;
        font-weight: 600;
        color: #64748b;
      `
      favicon.textContent = cred.title.charAt(0).toUpperCase()
      item.appendChild(favicon)

      const info = document.createElement('div')
      info.style.cssText = `
        flex: 1;
        min-width: 0;
      `

      const title = document.createElement('div')
      title.style.cssText = `
        font-weight: 500;
        font-size: 13px;
        color: #1e293b;
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
      `
      title.textContent = cred.title
      info.appendChild(title)

      const username = document.createElement('div')
      username.style.cssText = `
        font-size: 12px;
        color: #64748b;
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
      `
      username.textContent = cred.username
      info.appendChild(username)

      item.appendChild(info)

      item.addEventListener('click', () => {
        onSelect(cred)
        hideCredentialPopup()
      })

      content.appendChild(item)
    })
  }

  popup.appendChild(content)

  const rect = anchorElement.getBoundingClientRect()
  const scrollX = window.scrollX
  const scrollY = window.scrollY

  document.body.appendChild(popup)

  const popupRect = popup.getBoundingClientRect()
  let top = rect.bottom + scrollY + 8
  let left = rect.left + scrollX

  if (left + popupRect.width > window.innerWidth) {
    left = window.innerWidth - popupRect.width - 16
  }

  if (top + popupRect.height > window.innerHeight + scrollY) {
    top = rect.top + scrollY - popupRect.height - 8
  }

  popup.style.top = `${top}px`
  popup.style.left = `${left}px`

  activePopup = popup

  setTimeout(() => {
    document.addEventListener('click', handleOutsideClick)
  }, 0)
}

function handleOutsideClick(e: MouseEvent): void {
  if (activePopup && !activePopup.contains(e.target as Node)) {
    hideCredentialPopup()
  }
}

export function hideCredentialPopup(): void {
  if (activePopup) {
    activePopup.remove()
    activePopup = null
    document.removeEventListener('click', handleOutsideClick)
  }
}

export function injectStyles(): void {
  if (document.getElementById('aegispass-styles')) return

  const style = document.createElement('style')
  style.id = 'aegispass-styles'
  style.textContent = `
    @keyframes aegisSlideIn {
      from {
        opacity: 0;
        transform: translateY(-8px);
      }
      to {
        opacity: 1;
        transform: translateY(0);
      }
    }

    .${AEGIS_ICON_CLASS} {
      all: initial;
      box-sizing: border-box;
    }

    .${AEGIS_POPUP_CLASS} {
      all: initial;
      box-sizing: border-box;
    }

    .${AEGIS_POPUP_CLASS} * {
      box-sizing: border-box;
    }
  `
  document.head.appendChild(style)
}