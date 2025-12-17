import { StrengthResult, StrengthLevel, PatternMatch, GeneratorSettings } from '../types'
import { calculateCharsetSize } from './generator'
import { getWordlistSize } from './wordlist'

const COMMON_PASSWORDS = [
  'password', '123456', '12345678', 'qwerty', 'abc123', 'monkey', 'letmein',
  'dragon', '111111', 'baseball', 'iloveyou', 'trustno1', 'sunshine', 'master',
  'welcome', 'shadow', 'ashley', 'football', 'jesus', 'michael', 'ninja',
  'mustang', 'password1', '123456789', 'adobe123', 'admin', '1234567890',
  'photoshop', '1234567', '000000', 'qwertyuiop', 'azerty', 'princess',
  '121212', 'charlie', 'donald', 'passw0rd', 'qwerty123', 'login', 'starwars'
]

const KEYBOARD_PATTERNS = [
  'qwerty', 'qwertz', 'azerty', 'asdfgh', 'zxcvbn', '12345', '67890',
  'qazwsx', 'edcrfv', 'tgbyhn', 'ujmik', 'wsxedc', 'rfvtgb', 'yhnujm',
  '!@#$%', '^&*()', 'poiuyt', 'lkjhgf', 'mnbvcx', '09876'
]

const SEQUENCES = 'abcdefghijklmnopqrstuvwxyz0123456789'

function detectPatterns(password: string): PatternMatch[] {
  const patterns: PatternMatch[] = []
  const lower = password.toLowerCase()

  COMMON_PASSWORDS.forEach(common => {
    if (lower.includes(common)) {
      patterns.push({
        type: 'common',
        value: common,
        penalty: 0.5
      })
    }
  })

  KEYBOARD_PATTERNS.forEach(pattern => {
    if (lower.includes(pattern)) {
      patterns.push({
        type: 'keyboard',
        value: pattern,
        penalty: 0.3
      })
    }
  })

  for (let i = 0; i < lower.length - 2; i++) {
    const sub = lower.substring(i, i + 3)
    if (SEQUENCES.includes(sub) || SEQUENCES.split('').reverse().join('').includes(sub)) {
      patterns.push({
        type: 'sequence',
        value: sub,
        penalty: 0.2
      })
      break
    }
  }

  const repeatRegex = /(.)\1{2,}/g
  let match
  while ((match = repeatRegex.exec(password)) !== null) {
    patterns.push({
      type: 'repeat',
      value: match[0],
      penalty: 0.3
    })
  }

  const datePatterns = [
    /\b(19|20)\d{2}\b/,
    /\b(0[1-9]|1[0-2])(0[1-9]|[12]\d|3[01])\b/,
    /\b(0[1-9]|[12]\d|3[01])(0[1-9]|1[0-2])\b/
  ]

  datePatterns.forEach(pattern => {
    if (pattern.test(password)) {
      const dateMatch = password.match(pattern)
      if (dateMatch) {
        patterns.push({
          type: 'date',
          value: dateMatch[0],
          penalty: 0.25
        })
      }
    }
  })

  return patterns
}

function calculateEntropy(password: string, settings?: GeneratorSettings): number {
  if (settings?.passphraseMode) {
    const wordCount = password.split(settings.passphraseSeparator).filter(w => w.length > 0).length
    const hasNumber = /\d+$/.test(password)
    const actualWordCount = hasNumber ? wordCount - 1 : wordCount
    const wordlistEntropy = Math.log2(getWordlistSize()) * actualWordCount
    const numberEntropy = hasNumber ? Math.log2(100) : 0
    return wordlistEntropy + numberEntropy
  }

  const charsetSize = calculateCharsetSize(settings || {
    length: password.length,
    lowercase: /[a-z]/.test(password),
    uppercase: /[A-Z]/.test(password),
    numbers: /[0-9]/.test(password),
    symbols: /[!@#$%^&*()_+\-=\[\]{}|;:,.<>?]/.test(password),
    avoidAmbiguous: false,
    pronounceable: false,
    passphraseMode: false,
    passphraseLength: 4,
    passphraseSeparator: '-',
    passphraseCapitalize: true,
    passphraseIncludeNumber: true
  })

  return password.length * Math.log2(charsetSize)
}

function getCrackTime(entropy: number): { display: string; seconds: number } {
  const guessesPerSecond = 1e10
  const totalGuesses = Math.pow(2, entropy)
  const seconds = totalGuesses / guessesPerSecond / 2

  if (seconds < 1) {
    return { display: 'instant', seconds }
  }
  if (seconds < 60) {
    return { display: `${Math.round(seconds)} seconds`, seconds }
  }
  if (seconds < 3600) {
    return { display: `${Math.round(seconds / 60)} minutes`, seconds }
  }
  if (seconds < 86400) {
    return { display: `${Math.round(seconds / 3600)} hours`, seconds }
  }
  if (seconds < 2592000) {
    return { display: `${Math.round(seconds / 86400)} days`, seconds }
  }
  if (seconds < 31536000) {
    return { display: `${Math.round(seconds / 2592000)} months`, seconds }
  }
  if (seconds < 31536000 * 100) {
    return { display: `${Math.round(seconds / 31536000)} years`, seconds }
  }
  if (seconds < 31536000 * 1000) {
    return { display: `${Math.round(seconds / 31536000)} years`, seconds }
  }
  if (seconds < 31536000 * 1000000) {
    return { display: `${Math.round(seconds / (31536000 * 1000))}k years`, seconds }
  }
  if (seconds < 31536000 * 1e9) {
    return { display: `${Math.round(seconds / (31536000 * 1e6))}M years`, seconds }
  }
  if (seconds < 31536000 * 1e12) {
    return { display: `${Math.round(seconds / (31536000 * 1e9))}B years`, seconds }
  }
  return { display: 'centuries+', seconds }
}

function getStrengthLevel(score: number): StrengthLevel {
  if (score < 20) return 'very-weak'
  if (score < 40) return 'weak'
  if (score < 60) return 'fair'
  if (score < 80) return 'strong'
  return 'very-strong'
}

function generateFeedback(password: string, patterns: PatternMatch[], entropy: number): string[] {
  const feedback: string[] = []

  if (password.length < 8) {
    feedback.push('Password is too short. Use at least 8 characters.')
  } else if (password.length < 12) {
    feedback.push('Consider using at least 12 characters for better security.')
  }

  if (!/[a-z]/.test(password)) {
    feedback.push('Add lowercase letters for more variety.')
  }

  if (!/[A-Z]/.test(password)) {
    feedback.push('Add uppercase letters to increase strength.')
  }

  if (!/[0-9]/.test(password)) {
    feedback.push('Include numbers to make it stronger.')
  }

  if (!/[!@#$%^&*()_+\-=\[\]{}|;:,.<>?]/.test(password)) {
    feedback.push('Add symbols for maximum security.')
  }

  patterns.forEach(pattern => {
    switch (pattern.type) {
      case 'common':
        feedback.push(`Contains common password pattern: "${pattern.value}"`)
        break
      case 'keyboard':
        feedback.push(`Contains keyboard pattern: "${pattern.value}"`)
        break
      case 'sequence':
        feedback.push('Contains sequential characters.')
        break
      case 'repeat':
        feedback.push('Contains repeated characters.')
        break
      case 'date':
        feedback.push('Contains a date pattern.')
        break
    }
  })

  if (entropy >= 80 && feedback.length === 0) {
    feedback.push('Excellent! This is a very strong password.')
  } else if (entropy >= 60 && feedback.length === 0) {
    feedback.push('Good password strength.')
  }

  return feedback
}

export function analyzePassword(password: string, settings?: GeneratorSettings): StrengthResult {
  if (!password || password.length === 0) {
    return {
      score: 0,
      level: 'very-weak',
      entropy: 0,
      crackTime: 'instant',
      crackTimeSeconds: 0,
      feedback: ['Enter a password to analyze its strength.'],
      patterns: []
    }
  }

  const patterns = detectPatterns(password)
  let entropy = calculateEntropy(password, settings)

  patterns.forEach(pattern => {
    entropy *= (1 - pattern.penalty)
  })

  entropy = Math.max(0, entropy)

  const score = Math.min(100, (entropy / 128) * 100)
  const level = getStrengthLevel(score)
  const crackTimeResult = getCrackTime(entropy)
  const feedback = generateFeedback(password, patterns, entropy)

  return {
    score,
    level,
    entropy: Math.round(entropy * 10) / 10,
    crackTime: crackTimeResult.display,
    crackTimeSeconds: crackTimeResult.seconds,
    feedback,
    patterns
  }
}

export function getStrengthColor(level: StrengthLevel): string {
  switch (level) {
    case 'very-weak':
      return 'bg-red-500'
    case 'weak':
      return 'bg-orange-500'
    case 'fair':
      return 'bg-yellow-500'
    case 'strong':
      return 'bg-green-500'
    case 'very-strong':
      return 'bg-emerald-500'
    default:
      return 'bg-gray-500'
  }
}

export function getStrengthGradient(level: StrengthLevel): string {
  switch (level) {
    case 'very-weak':
      return 'from-red-500 to-red-600'
    case 'weak':
      return 'from-orange-500 to-orange-600'
    case 'fair':
      return 'from-yellow-500 to-yellow-600'
    case 'strong':
      return 'from-green-500 to-green-600'
    case 'very-strong':
      return 'from-emerald-500 to-teal-500'
    default:
      return 'from-gray-500 to-gray-600'
  }
}

export function getStrengthLabel(level: StrengthLevel): string {
  switch (level) {
    case 'very-weak':
      return 'Very Weak'
    case 'weak':
      return 'Weak'
    case 'fair':
      return 'Fair'
    case 'strong':
      return 'Strong'
    case 'very-strong':
      return 'Very Strong'
    default:
      return 'Unknown'
  }
}