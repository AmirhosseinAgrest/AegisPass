import { GeneratorSettings } from '../types'
import { getRandomWords } from './wordlist'

const LOWERCASE = 'abcdefghijklmnopqrstuvwxyz'
const UPPERCASE = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'
const NUMBERS = '0123456789'
const SYMBOLS = '!@#$%^&*()_+-=[]{}|;:,.<>?'

const CONSONANTS = 'bcdfghjklmnpqrstvwxyz'
const VOWELS = 'aeiou'

function getSecureRandomNumber(max: number): number {
  const randomArray = new Uint32Array(1)
  crypto.getRandomValues(randomArray)
  return randomArray[0] % max
}

function shuffleArray<T>(array: T[]): T[] {
  const result = [...array]
  for (let i = result.length - 1; i > 0; i--) {
    const j = getSecureRandomNumber(i + 1)
    ;[result[i], result[j]] = [result[j], result[i]]
  }
  return result
}

function generateRandomPassword(settings: GeneratorSettings): string {
  let charset = ''
  const requiredChars: string[] = []

  if (settings.lowercase) {
    let chars = LOWERCASE
    if (settings.avoidAmbiguous) {
      chars = chars.replace(/[l]/g, '')
    }
    charset += chars
    requiredChars.push(chars[getSecureRandomNumber(chars.length)])
  }

  if (settings.uppercase) {
    let chars = UPPERCASE
    if (settings.avoidAmbiguous) {
      chars = chars.replace(/[IO]/g, '')
    }
    charset += chars
    requiredChars.push(chars[getSecureRandomNumber(chars.length)])
  }

  if (settings.numbers) {
    let chars = NUMBERS
    if (settings.avoidAmbiguous) {
      chars = chars.replace(/[01]/g, '')
    }
    charset += chars
    requiredChars.push(chars[getSecureRandomNumber(chars.length)])
  }

  if (settings.symbols) {
    charset += SYMBOLS
    requiredChars.push(SYMBOLS[getSecureRandomNumber(SYMBOLS.length)])
  }

  if (charset.length === 0) {
    charset = LOWERCASE
    requiredChars.push(LOWERCASE[getSecureRandomNumber(LOWERCASE.length)])
  }

  const remainingLength = settings.length - requiredChars.length
  const passwordChars: string[] = [...requiredChars]

  for (let i = 0; i < remainingLength; i++) {
    passwordChars.push(charset[getSecureRandomNumber(charset.length)])
  }

  return shuffleArray(passwordChars).join('')
}

function generatePronounceablePassword(settings: GeneratorSettings): string {
  let password = ''
  let useConsonant = getSecureRandomNumber(2) === 0

  while (password.length < settings.length) {
    if (useConsonant) {
      let chars = CONSONANTS
      if (settings.uppercase && getSecureRandomNumber(3) === 0) {
        chars = chars.toUpperCase()
      }
      password += chars[getSecureRandomNumber(chars.length)]
    } else {
      let chars = VOWELS
      if (settings.uppercase && getSecureRandomNumber(3) === 0) {
        chars = chars.toUpperCase()
      }
      password += chars[getSecureRandomNumber(chars.length)]
    }
    useConsonant = !useConsonant

    if (settings.numbers && password.length < settings.length && getSecureRandomNumber(5) === 0) {
      password += NUMBERS[getSecureRandomNumber(NUMBERS.length)]
    }
  }

  return password.slice(0, settings.length)
}

function generatePassphrase(settings: GeneratorSettings): string {
  const words = getRandomWords(settings.passphraseLength)
  
  let processedWords = words.map(word => {
    if (settings.passphraseCapitalize) {
      return word.charAt(0).toUpperCase() + word.slice(1)
    }
    return word
  })

  let passphrase = processedWords.join(settings.passphraseSeparator)

  if (settings.passphraseIncludeNumber) {
    const randomNum = getSecureRandomNumber(100)
    passphrase += settings.passphraseSeparator + randomNum
  }

  return passphrase
}

export function generatePassword(settings: GeneratorSettings): string {
  if (settings.passphraseMode) {
    return generatePassphrase(settings)
  }

  if (settings.pronounceable) {
    return generatePronounceablePassword(settings)
  }

  return generateRandomPassword(settings)
}

export function getDefaultGeneratorSettings(): GeneratorSettings {
  return {
    length: 20,
    lowercase: true,
    uppercase: true,
    numbers: true,
    symbols: true,
    avoidAmbiguous: false,
    pronounceable: false,
    passphraseMode: false,
    passphraseLength: 4,
    passphraseSeparator: '-',
    passphraseCapitalize: true,
    passphraseIncludeNumber: true,
  }
}

export function calculateCharsetSize(settings: GeneratorSettings): number {
  if (settings.passphraseMode) {
    return 2048
  }

  let size = 0

  if (settings.lowercase) {
    size += settings.avoidAmbiguous ? 25 : 26
  }

  if (settings.uppercase) {
    size += settings.avoidAmbiguous ? 24 : 26
  }

  if (settings.numbers) {
    size += settings.avoidAmbiguous ? 8 : 10
  }

  if (settings.symbols) {
    size += SYMBOLS.length
  }

  return Math.max(size, 1)
}