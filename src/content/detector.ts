import { LoginForm } from '../types'



const PASSWORD_SELECTORS = [
  'input[type="password"]',
  'input[autocomplete="current-password"]',
  'input[autocomplete="new-password"]',
]

function generateFieldId(): string {
  return 'aegis_' + Math.random().toString(36).substring(2, 11)
}

function isVisible(element: HTMLElement): boolean {
  const style = window.getComputedStyle(element)
  const rect = element.getBoundingClientRect()

  return (
    style.display !== 'none' &&
    style.visibility !== 'hidden' &&
    style.opacity !== '0' &&
    rect.width > 0 &&
    rect.height > 0
  )
}

function detectFieldType(input: HTMLInputElement): 'username' | 'password' | 'email' | null {
  const type = input.type.toLowerCase()
  const name = (input.name || '').toLowerCase()
  const id = (input.id || '').toLowerCase()
  const placeholder = (input.placeholder || '').toLowerCase()
  const autocomplete = (input.autocomplete || '').toLowerCase()

  if (type === 'password') {
    return 'password'
  }

  if (type === 'email' || autocomplete === 'email' || name.includes('email') || id.includes('email') || placeholder.includes('email')) {
    return 'email'
  }

  if (
    autocomplete === 'username' ||
    name.includes('user') ||
    name.includes('login') ||
    name.includes('account') ||
    id.includes('user') ||
    id.includes('login') ||
    placeholder.includes('user') ||
    placeholder.includes('login')
  ) {
    return 'username'
  }

  return null
}

function findInputsInForm(form: HTMLFormElement): { username: HTMLInputElement | null; password: HTMLInputElement | null; email: HTMLInputElement | null } {
  const inputs = form.querySelectorAll('input')
  let username: HTMLInputElement | null = null
  let password: HTMLInputElement | null = null
  let email: HTMLInputElement | null = null

  inputs.forEach((input) => {
    if (!isVisible(input)) return

    const fieldType = detectFieldType(input)

    if (fieldType === 'password' && !password) {
      password = input
    } else if (fieldType === 'email' && !email) {
      email = input
    } else if (fieldType === 'username' && !username) {
      username = input
    }
  })

  if (!username && email) {
    username = email
  }

  return { username, password, email }
}

function findStandaloneInputs(): { username: HTMLInputElement | null; password: HTMLInputElement | null; email: HTMLInputElement | null } {
  let username: HTMLInputElement | null = null
  let password: HTMLInputElement | null = null
  let email: HTMLInputElement | null = null

  const passwordInputs = document.querySelectorAll<HTMLInputElement>(PASSWORD_SELECTORS.join(','))
  passwordInputs.forEach((input) => {
    if (isVisible(input) && !password) {
      password = input
    }
  })

  if (password) {
    const allInputs = document.querySelectorAll<HTMLInputElement>('input[type="text"], input[type="email"]')
    allInputs.forEach((input) => {
      if (!isVisible(input)) return

      const rect = input.getBoundingClientRect()
      const passRect = password!.getBoundingClientRect()

      if (Math.abs(rect.top - passRect.top) < 200 || rect.top < passRect.top) {
        const fieldType = detectFieldType(input)
        if (fieldType === 'email' && !email) {
          email = input
        } else if ((fieldType === 'username' || fieldType === 'email') && !username) {
          username = input
        }
      }
    })
  }

  return { username, password, email }
}

export function detectLoginForms(): LoginForm[] {
  const forms: LoginForm[] = []
  const processedPasswords = new Set<HTMLInputElement>()

  const formElements = document.querySelectorAll('form')
  formElements.forEach((form) => {
    const { username, password, email } = findInputsInForm(form)

    if (password && isVisible(password)) {
      processedPasswords.add(password)

      const loginForm: LoginForm = {
        id: generateFieldId(),
        usernameField: username ? {
          element: username,
          type: 'username',
          rect: username.getBoundingClientRect(),
          id: generateFieldId()
        } : null,
        passwordField: {
          element: password,
          type: 'password',
          rect: password.getBoundingClientRect(),
          id: generateFieldId()
        },
        emailField: email && email !== username ? {
          element: email,
          type: 'email',
          rect: email.getBoundingClientRect(),
          id: generateFieldId()
        } : null,
        formElement: form
      }

      forms.push(loginForm)
    }
  })

  const { username, password, email } = findStandaloneInputs()
  if (password && !processedPasswords.has(password)) {
    const loginForm: LoginForm = {
      id: generateFieldId(),
      usernameField: username ? {
        element: username,
        type: 'username',
        rect: username.getBoundingClientRect(),
        id: generateFieldId()
      } : null,
      passwordField: {
        element: password,
        type: 'password',
        rect: password.getBoundingClientRect(),
        id: generateFieldId()
      },
      emailField: email && email !== username ? {
        element: email,
        type: 'email',
        rect: email.getBoundingClientRect(),
        id: generateFieldId()
      } : null,
      formElement: null
    }

    forms.push(loginForm)
  }

  return forms
}

export function getLoginFormInfo(): { hasLoginForm: boolean; formCount: number } {
  const forms = detectLoginForms()
  return {
    hasLoginForm: forms.length > 0,
    formCount: forms.length
  }
}