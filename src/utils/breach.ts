import { BreachCheckResult } from '../types'

async function sha1Hash(text: string): Promise<string> {
  const encoder = new TextEncoder()
  const data = encoder.encode(text)
  const hashBuffer = await crypto.subtle.digest('SHA-1', data)
  const hashArray = Array.from(new Uint8Array(hashBuffer))
  return hashArray.map(b => b.toString(16).padStart(2, '0')).join('').toUpperCase()
}

export async function checkPasswordBreach(password: string): Promise<BreachCheckResult> {
  try {
    const hash = await sha1Hash(password)
    const prefix = hash.substring(0, 5)
    const suffix = hash.substring(5)

    const response = await fetch(`https://api.pwnedpasswords.com/range/${prefix}`, {
      headers: {
        'Add-Padding': 'true'
      }
    })

    if (!response.ok) {
      throw new Error('Failed to check breach database')
    }

    const text = await response.text()
    const lines = text.split('\n')

    for (const line of lines) {
      const [hashSuffix, count] = line.split(':')
      if (hashSuffix.trim() === suffix) {
        return {
          isBreached: true,
          breachCount: parseInt(count.trim(), 10)
        }
      }
    }

    return {
      isBreached: false,
      breachCount: 0
    }
  } catch (error) {
    return {
      isBreached: false,
      breachCount: 0,
      error: error instanceof Error ? error.message : 'Unknown error'
    }
  }
}

export async function checkMultiplePasswords(
  passwords: string[],
  onProgress?: (checked: number, total: number) => void
): Promise<Map<string, BreachCheckResult>> {
  const results = new Map<string, BreachCheckResult>()
  const uniquePasswords = [...new Set(passwords)]

  for (let i = 0; i < uniquePasswords.length; i++) {
    const password = uniquePasswords[i]
    const result = await checkPasswordBreach(password)
    results.set(password, result)

    if (onProgress) {
      onProgress(i + 1, uniquePasswords.length)
    }

    if (i < uniquePasswords.length - 1) {
      await new Promise(resolve => setTimeout(resolve, 100))
    }
  }

  return results
}

export function formatBreachCount(count: number): string {
  if (count >= 1000000) {
    return `${(count / 1000000).toFixed(1)}M`
  }
  if (count >= 1000) {
    return `${(count / 1000).toFixed(1)}K`
  }
  return count.toString()
}