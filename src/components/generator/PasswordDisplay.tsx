import { useState, useEffect } from 'react'
import { cn } from '../../utils/cn'
import { CopyIcon, CheckIcon, RefreshIcon, EyeIcon, EyeOffIcon } from '../icons/Icons'
import { IconButton } from '../common/IconButton'
import { StrengthResult } from '../../types'
import { getStrengthGradient } from '../../utils/strength'

interface PasswordDisplayProps {
  password: string
  strength: StrengthResult | null
  onGenerate: () => void
  onCopy: () => void
  copied: boolean
}

export function PasswordDisplay({
  password,
  strength,
  onGenerate,
  onCopy,
  copied
}: PasswordDisplayProps) {
  const [isVisible, setIsVisible] = useState(true)
  const [isAnimating, setIsAnimating] = useState(false)

  useEffect(() => {
    if (password) {
      setIsAnimating(true)
      const timer = setTimeout(() => setIsAnimating(false), 300)
      return () => clearTimeout(timer)
    }
  }, [password])

  const gradient = strength ? getStrengthGradient(strength.level) : 'from-primary-500 to-purple-500'

  return (
    <div className="relative">
      <div className={cn(
        'absolute inset-0 bg-gradient-to-r opacity-20 blur-xl transition-all duration-500',
        gradient
      )} />
      
      <div className="relative bg-white dark:bg-dark-800 rounded-2xl border border-dark-100 dark:border-dark-700 overflow-hidden">
        <div className="p-4">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-medium text-dark-500 dark:text-dark-400 uppercase tracking-wider">
              Generated Password
            </span>
            <div className="flex items-center gap-1">
              <IconButton
                onClick={() => setIsVisible(!isVisible)}
                tooltip={isVisible ? 'Hide password' : 'Show password'}
                size="sm"
              >
                {isVisible ? <EyeOffIcon size={16} /> : <EyeIcon size={16} />}
              </IconButton>
            </div>
          </div>

          <div className={cn(
            'font-mono text-lg md:text-xl break-all leading-relaxed min-h-[3.5rem] flex items-center transition-all duration-300',
            isAnimating && 'animate-pulse',
            password ? 'text-dark-900 dark:text-dark-100' : 'text-dark-400 dark:text-dark-500'
          )}>
            {password || 'Click generate to create a password'}
          </div>
        </div>

        <div className="flex items-center gap-2 p-3 bg-dark-50 dark:bg-dark-700/50 border-t border-dark-100 dark:border-dark-700">
          <button
            onClick={onGenerate}
            className={cn(
              'flex-1 flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl font-medium text-sm text-white transition-all duration-200 active:scale-95',
              'bg-gradient-to-r shadow-lg hover:shadow-xl',
              gradient,
              `shadow-${strength?.level === 'very-strong' ? 'emerald' : strength?.level === 'strong' ? 'green' : strength?.level === 'fair' ? 'yellow' : strength?.level === 'weak' ? 'orange' : 'red'}-500/25`
            )}
          >
            <RefreshIcon size={18} className={isAnimating ? 'animate-spin' : ''} />
            Generate
          </button>

          <IconButton
            onClick={onCopy}
            variant={copied ? 'primary' : 'secondary'}
            tooltip={copied ? 'Copied!' : 'Copy to clipboard'}
            disabled={!password}
          >
            {copied ? <CheckIcon size={18} /> : <CopyIcon size={18} />}
          </IconButton>
        </div>
      </div>
    </div>
  )
}