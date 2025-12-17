import { PasswordEntry, PasswordHealthResult, HealthIssue, StrengthLevel } from '../types'
import { analyzePassword } from './strength'

const OLD_PASSWORD_DAYS = 180
const WEAK_STRENGTH_THRESHOLD: StrengthLevel[] = ['very-weak', 'weak']

export function analyzePasswordHealth(entries: PasswordEntry[]): PasswordHealthResult {
  const weakPasswords: PasswordEntry[] = []
  const reusedPasswords = new Map<string, PasswordEntry[]>()
  const oldPasswords: PasswordEntry[] = []
  const compromisedPasswords: PasswordEntry[] = []
  const recommendations: string[] = []

  const passwordMap = new Map<string, PasswordEntry[]>()

  entries.forEach(entry => {
    const strength = analyzePassword(entry.password)
    if (WEAK_STRENGTH_THRESHOLD.includes(strength.level)) {
      weakPasswords.push(entry)
    }

    const existing = passwordMap.get(entry.password) || []
    existing.push(entry)
    passwordMap.set(entry.password, existing)

    const daysSinceUpdate = (Date.now() - entry.updatedAt) / (1000 * 60 * 60 * 24)
    if (daysSinceUpdate > OLD_PASSWORD_DAYS) {
      oldPasswords.push(entry)
    }
  })

  passwordMap.forEach((entriesWithPassword, password) => {
    if (entriesWithPassword.length > 1) {
      reusedPasswords.set(password, entriesWithPassword)
    }
  })

  let healthScore = 100

  const weakPercentage = (weakPasswords.length / Math.max(entries.length, 1)) * 100
  healthScore -= weakPercentage * 0.4

  const reusedCount = Array.from(reusedPasswords.values()).reduce((acc, arr) => acc + arr.length, 0)
  const reusedPercentage = (reusedCount / Math.max(entries.length, 1)) * 100
  healthScore -= reusedPercentage * 0.35

  const oldPercentage = (oldPasswords.length / Math.max(entries.length, 1)) * 100
  healthScore -= oldPercentage * 0.15

  const compromisedPercentage = (compromisedPasswords.length / Math.max(entries.length, 1)) * 100
  healthScore -= compromisedPercentage * 0.5

  healthScore = Math.max(0, Math.min(100, healthScore))

  if (weakPasswords.length > 0) {
    recommendations.push(`Update ${weakPasswords.length} weak password${weakPasswords.length > 1 ? 's' : ''} to improve security`)
  }

  if (reusedPasswords.size > 0) {
    recommendations.push(`Stop reusing passwords across ${reusedPasswords.size} group${reusedPasswords.size > 1 ? 's' : ''} of accounts`)
  }

  if (oldPasswords.length > 0) {
    recommendations.push(`Consider updating ${oldPasswords.length} password${oldPasswords.length > 1 ? 's' : ''} older than 6 months`)
  }

  if (compromisedPasswords.length > 0) {
    recommendations.push(`Immediately change ${compromisedPasswords.length} compromised password${compromisedPasswords.length > 1 ? 's' : ''}`)
  }

  if (recommendations.length === 0 && entries.length > 0) {
    recommendations.push('Great job! Your passwords are in good health')
  }

  return {
    totalPasswords: entries.length,
    weakPasswords,
    reusedPasswords,
    oldPasswords,
    compromisedPasswords,
    healthScore: Math.round(healthScore),
    recommendations
  }
}

export function getHealthIssues(healthResult: PasswordHealthResult): HealthIssue[] {
  const issues: HealthIssue[] = []

  healthResult.compromisedPasswords.forEach(entry => {
    issues.push({
      type: 'compromised',
      entry,
      details: 'This password was found in a data breach',
      severity: 'high'
    })
  })

  healthResult.weakPasswords.forEach(entry => {
    issues.push({
      type: 'weak',
      entry,
      details: 'This password is too weak and easy to guess',
      severity: 'high'
    })
  })

  healthResult.reusedPasswords.forEach((entries, _password) => {
    entries.forEach(entry => {
      issues.push({
        type: 'reused',
        entry,
        details: `This password is used by ${entries.length} accounts`,
        severity: 'medium'
      })
    })
  })

  healthResult.oldPasswords.forEach(entry => {
    const days = Math.floor((Date.now() - entry.updatedAt) / (1000 * 60 * 60 * 24))
    issues.push({
      type: 'old',
      entry,
      details: `This password hasn't been changed in ${days} days`,
      severity: 'low'
    })
  })

  issues.sort((a, b) => {
    const severityOrder = { high: 0, medium: 1, low: 2 }
    return severityOrder[a.severity] - severityOrder[b.severity]
  })

  return issues
}

export function getHealthScoreColor(score: number): string {
  if (score >= 80) return 'text-green-500'
  if (score >= 60) return 'text-yellow-500'
  if (score >= 40) return 'text-orange-500'
  return 'text-red-500'
}

export function getHealthScoreGradient(score: number): string {
  if (score >= 80) return 'from-green-500 to-emerald-500'
  if (score >= 60) return 'from-yellow-500 to-orange-500'
  if (score >= 40) return 'from-orange-500 to-red-500'
  return 'from-red-500 to-red-600'
}

export function getHealthScoreLabel(score: number): string {
  if (score >= 80) return 'Excellent'
  if (score >= 60) return 'Good'
  if (score >= 40) return 'Fair'
  if (score >= 20) return 'Poor'
  return 'Critical'
}

export function getIssueIcon(type: HealthIssue['type']): string {
  switch (type) {
    case 'compromised':
      return '🚨'
    case 'weak':
      return '⚠️'
    case 'reused':
      return '🔄'
    case 'old':
      return '⏰'
    default:
      return '❓'
  }
}

export function getIssueSeverityColor(severity: HealthIssue['severity']): string {
  switch (severity) {
    case 'high':
      return 'bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-300 border-red-200 dark:border-red-800'
    case 'medium':
      return 'bg-orange-100 dark:bg-orange-900/30 text-orange-700 dark:text-orange-300 border-orange-200 dark:border-orange-800'
    case 'low':
      return 'bg-yellow-100 dark:bg-yellow-900/30 text-yellow-700 dark:text-yellow-300 border-yellow-200 dark:border-yellow-800'
    default:
      return 'bg-gray-100 dark:bg-gray-900/30 text-gray-700 dark:text-gray-300 border-gray-200 dark:border-gray-800'
  }
}