
import { cn } from '../../utils/cn'
import { StrengthResult } from '../../types'
import { getStrengthColor, getStrengthGradient, getStrengthLabel } from '../../utils/strength'
import { ShieldIcon, AlertIcon, CheckIcon } from '../icons/Icons'

interface StrengthMeterProps {
  strength: StrengthResult | null
  showDetails?: boolean
}

export function StrengthMeter({ strength, showDetails = true }: StrengthMeterProps) {
  if (!strength) {
    return null
  }

  const segments = 5
  const filledSegments = Math.ceil((strength.score / 100) * segments)

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className={cn(
            'w-8 h-8 rounded-lg flex items-center justify-center bg-gradient-to-br',
            getStrengthGradient(strength.level)
          )}>
            <ShieldIcon size={16} className="text-white" />
          </div>
          <div>
            <p className="text-sm font-semibold text-dark-900 dark:text-dark-100">
              {getStrengthLabel(strength.level)}
            </p>
            <p className="text-xs text-dark-500 dark:text-dark-400">
              {strength.entropy} bits of entropy
            </p>
          </div>
        </div>
        <div className="text-right">
          <p className="text-sm font-mono font-bold text-dark-900 dark:text-dark-100">
            {Math.round(strength.score)}%
          </p>
          <p className="text-xs text-dark-500 dark:text-dark-400">
            Score
          </p>
        </div>
      </div>

      <div className="flex gap-1.5">
        {Array.from({ length: segments }).map((_, i) => (
          <div
            key={i}
            className={cn(
              'h-2 flex-1 rounded-full transition-all duration-300',
              i < filledSegments
                ? getStrengthColor(strength.level)
                : 'bg-dark-200 dark:bg-dark-600'
            )}
            style={{
              transitionDelay: `${i * 50}ms`
            }}
          />
        ))}
      </div>

      <div className="flex items-center justify-between py-2 px-3 bg-dark-50 dark:bg-dark-700/50 rounded-xl">
        <span className="text-xs font-medium text-dark-600 dark:text-dark-300">
          Time to crack:
        </span>
        <span className={cn(
          'text-sm font-bold',
          strength.crackTimeSeconds < 86400 ? 'text-red-500' :
          strength.crackTimeSeconds < 31536000 ? 'text-orange-500' :
          strength.crackTimeSeconds < 31536000 * 100 ? 'text-yellow-500' :
          'text-green-500'
        )}>
          {strength.crackTime}
        </span>
      </div>

      {showDetails && strength.feedback.length > 0 && (
        <div className="space-y-2">
          {strength.feedback.map((item, index) => {
            const isPositive = item.includes('Excellent') || item.includes('Good')
            return (
              <div
                key={index}
                className={cn(
                  'flex items-start gap-2 text-xs p-2 rounded-lg',
                  isPositive
                    ? 'bg-green-50 dark:bg-green-900/20 text-green-700 dark:text-green-300'
                    : 'bg-amber-50 dark:bg-amber-900/20 text-amber-700 dark:text-amber-300'
                )}
              >
                {isPositive ? (
                  <CheckIcon size={14} className="mt-0.5 shrink-0" />
                ) : (
                  <AlertIcon size={14} className="mt-0.5 shrink-0" />
                )}
                <span>{item}</span>
              </div>
            )
          })}
        </div>
      )}

      {showDetails && strength.patterns.length > 0 && (
        <div className="space-y-2">
          <p className="text-xs font-medium text-dark-600 dark:text-dark-400 uppercase tracking-wider">
            Detected Patterns
          </p>
          <div className="flex flex-wrap gap-2">
            {strength.patterns.map((pattern, index) => (
              <span
                key={index}
                className="inline-flex items-center gap-1 px-2 py-1 text-xs font-medium bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-300 rounded-lg"
              >
                <AlertIcon size={12} />
                {pattern.type}: {pattern.value}
              </span>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}