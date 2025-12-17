import { useState } from 'react'
import { PasswordEntry } from '../../types'
import { checkPasswordBreach, formatBreachCount } from '../../utils/breach'
import { Button } from '../common/Button'
import { Card } from '../common/Card'
import { ShieldIcon, AlertIcon, CheckIcon, RefreshIcon } from '../icons/Icons'
import { cn } from '../../utils/cn'

interface BreachCheckerProps {
  entries: PasswordEntry[]
  onBreachedFound: (breached: PasswordEntry[]) => void
}

export function BreachChecker({ entries, onBreachedFound }: BreachCheckerProps) {
  const [isChecking, setIsChecking] = useState(false)
  const [progress, setProgress] = useState({ checked: 0, total: 0 })
  const [results, setResults] = useState<Map<string, { isBreached: boolean; count: number }> | null>(null)
  const [breachedEntries, setBreachedEntries] = useState<PasswordEntry[]>([])

  const handleCheck = async () => {
    setIsChecking(true)
    setProgress({ checked: 0, total: entries.length })
    
    const breached: PasswordEntry[] = []
    const resultMap = new Map<string, { isBreached: boolean; count: number }>()

    for (let i = 0; i < entries.length; i++) {
      const entry = entries[i]
      
      if (resultMap.has(entry.password)) {
        const existing = resultMap.get(entry.password)!
        if (existing.isBreached) {
          breached.push(entry)
        }
      } else {
        const result = await checkPasswordBreach(entry.password)
        resultMap.set(entry.password, { isBreached: result.isBreached, count: result.breachCount })
        
        if (result.isBreached) {
          breached.push(entry)
        }
      }

      setProgress({ checked: i + 1, total: entries.length })

      if (i < entries.length - 1) {
        await new Promise(resolve => setTimeout(resolve, 150))
      }
    }

    setResults(resultMap)
    setBreachedEntries(breached)
    onBreachedFound(breached)
    setIsChecking(false)
  }

  const breachedCount = breachedEntries.length
  const progressPercentage = progress.total > 0 ? (progress.checked / progress.total) * 100 : 0

  return (
    <Card>
      <div className="flex items-center gap-3 mb-4">
        <div className={cn(
          'w-10 h-10 rounded-xl flex items-center justify-center',
          results === null 
            ? 'bg-primary-100 dark:bg-primary-900/30'
            : breachedCount > 0 
              ? 'bg-red-100 dark:bg-red-900/30'
              : 'bg-green-100 dark:bg-green-900/30'
        )}>
          {results === null ? (
            <ShieldIcon size={20} className="text-primary-500" />
          ) : breachedCount > 0 ? (
            <AlertIcon size={20} className="text-red-500" />
          ) : (
            <CheckIcon size={20} className="text-green-500" />
          )}
        </div>
        <div className="flex-1">
          <h3 className="font-semibold text-dark-900 dark:text-dark-100 text-sm">
            Data Breach Check
          </h3>
          <p className="text-xs text-dark-500 dark:text-dark-400">
            {results === null 
              ? 'Check if your passwords appear in known data breaches'
              : breachedCount > 0
                ? `${breachedCount} password${breachedCount > 1 ? 's' : ''} found in breaches`
                : 'All passwords are safe'
            }
          </p>
        </div>
      </div>

      {isChecking && (
        <div className="mb-4">
          <div className="flex items-center justify-between text-xs text-dark-500 dark:text-dark-400 mb-2">
            <span>Checking passwords...</span>
            <span>{progress.checked} / {progress.total}</span>
          </div>
          <div className="h-2 bg-dark-100 dark:bg-dark-700 rounded-full overflow-hidden">
            <div 
              className="h-full bg-gradient-to-r from-primary-500 to-purple-500 transition-all duration-300"
              style={{ width: `${progressPercentage}%` }}
            />
          </div>
        </div>
      )}

      {results !== null && breachedCount > 0 && (
        <div className="mb-4 space-y-2 max-h-40 overflow-y-auto scrollbar-hide">
          {breachedEntries.map(entry => {
            const result = results.get(entry.password)
            return (
              <div 
                key={entry.id}
                className="flex items-center justify-between p-2 bg-red-50 dark:bg-red-900/20 rounded-lg"
              >
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-red-700 dark:text-red-300 truncate">
                    {entry.title}
                  </p>
                  <p className="text-xs text-red-600 dark:text-red-400">
                    {entry.username}
                  </p>
                </div>
                {result && (
                  <span className="text-xs font-medium text-red-500 bg-red-100 dark:bg-red-900/40 px-2 py-1 rounded">
                    {formatBreachCount(result.count)} exposures
                  </span>
                )}
              </div>
            )
          })}
        </div>
      )}

      <Button
        onClick={handleCheck}
        loading={isChecking}
        disabled={entries.length === 0}
        variant={results === null ? 'primary' : 'secondary'}
        className="w-full"
        icon={<RefreshIcon size={16} />}
      >
        {results === null ? 'Check for Breaches' : 'Check Again'}
      </Button>
    </Card>
  )
}