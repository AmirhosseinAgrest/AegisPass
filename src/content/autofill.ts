import { LoginForm, AutofillCredential } from '../types'
import { detectLoginForms } from './detector'

function setNativeValue(element: HTMLInputElement, value: string): void {
  const valueSetter = Object.getOwnPropertyDescriptor(element, 'value')?.set
  const prototype = Object.getPrototypeOf(element)
  const prototypeValueSetter = Object.getOwnPropertyDescriptor(prototype, 'value')?.set

  if (valueSetter && valueSetter !== prototypeValueSetter) {
    prototypeValueSetter?.call(element, value)
  } else {
    valueSetter?.call(element, value)
  }
}

function triggerInputEvents(element: HTMLInputElement): void {
  element.dispatchEvent(new Event('input', { bubbles: true, cancelable: true }))
  element.dispatchEvent(new Event('change', { bubbles: true, cancelable: true }))
  element.dispatchEvent(new KeyboardEvent('keydown', { bubbles: true, cancelable: true }))
  element.dispatchEvent(new KeyboardEvent('keyup', { bubbles: true, cancelable: true }))
  element.dispatchEvent(new FocusEvent('focus', { bubbles: true, cancelable: true }))
  element.dispatchEvent(new FocusEvent('blur', { bubbles: true, cancelable: true }))
}

function fillField(element: HTMLInputElement, value: string): boolean {
  try {
    element.focus()

    setNativeValue(element, value)
    element.value = value

    triggerInputEvents(element)

    return element.value === value
  } catch {
    return false
  }
}

export function autofillForm(credential: AutofillCredential, formId?: string): boolean {
  const forms = detectLoginForms()

  if (forms.length === 0) {
    return false
  }

  let targetForm: LoginForm | undefined

  if (formId) {
    targetForm = forms.find(f => f.id === formId)
  }

  if (!targetForm) {
    targetForm = forms[0]
  }

  let success = true

  if (targetForm.usernameField && credential.username) {
    const filled = fillField(targetForm.usernameField.element, credential.username)
    if (!filled) success = false
  } else if (targetForm.emailField && credential.username) {
    const filled = fillField(targetForm.emailField.element, credential.username)
    if (!filled) success = false
  }

  if (targetForm.passwordField && credential.password) {
    const filled = fillField(targetForm.passwordField.element, credential.password)
    if (!filled) success = false
  }

  return success
}

export function autofillUsername(username: string): boolean {
  const forms = detectLoginForms()

  for (const form of forms) {
    if (form.usernameField) {
      return fillField(form.usernameField.element, username)
    }
    if (form.emailField) {
      return fillField(form.emailField.element, username)
    }
  }

  return false
}

export function autofillPassword(password: string): boolean {
  const forms = detectLoginForms()

  for (const form of forms) {
    if (form.passwordField) {
      return fillField(form.passwordField.element, password)
    }
  }

  return false
}

export function clearAutofill(): void {
  const forms = detectLoginForms()

  forms.forEach(form => {
    if (form.usernameField) {
      fillField(form.usernameField.element, '')
    }
    if (form.emailField) {
      fillField(form.emailField.element, '')
    }
    if (form.passwordField) {
      fillField(form.passwordField.element, '')
    }
  })
}