import { AUTO_LOCK_OPTIONS, CLIPBOARD_TIMEOUT_OPTIONS } from '../../types'
import { useApp } from '../../hooks/useApp'
import { Card } from '../common/Card'
import { Toggle } from '../common/Toggle'
import { LockIcon, ShieldIcon, EyeIcon } from '../icons/Icons'
import { cn } from '../../utils/cn'

export function SecuritySettings() {
  const { state, updateSettings } = useApp()
  const { security } = state.settings

  const updateSecurity = (updates: Partial<typeof security>) => {
    updateSettings({
      security: { ...security, ...updates }
    })
  }

  return (
    <Card>
      <h3 className="text-sm font-semibold text-dark-900 dark:text-dark-100 mb-4">
        Security
      </h3>
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-primary-100 dark:bg-primary-900/30 flex items-center justify-center">
              <LockIcon size={16} className="text-primary-500" />
            </div>
            <div>
              <p className="text-sm font-medium text-dark-700 dark:text-dark-200">
                Auto-lock
              </p>
              <p className="text-xs text-dark-500 dark:text-dark-400">
                Lock vault after inactivity
              </p>
            </div>
          </div>
          <Toggle
            checked={security.autoLockEnabled}
            onChange={(checked) => updateSecurity({ autoLockEnabled: checked })}
            size="sm"
          />
        </div>

        {security.autoLockEnabled && (
          <div className="ml-11 grid grid-cols-3 gap-2">
            {AUTO_LOCK_OPTIONS.filter(o => o.value > 0).map((option) => (
              <button
                key={option.value}
                onClick={() => updateSecurity({ autoLockTimeout: option.value })}
                className={cn(
                  'px-2 py-1.5 rounded-lg text-xs font-medium transition-colors',
                  security.autoLockTimeout === option.value
                    ? 'bg-primary-500 text-white'
                    : 'bg-dark-100 dark:bg-dark-600 text-dark-600 dark:text-dark-300 hover:bg-dark-200 dark:hover:bg-dark-500'
                )}
              >
                {option.label}
              </button>
            ))}
          </div>
        )}

        <div className="h-px bg-dark-100 dark:bg-dark-700" />

        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-green-100 dark:bg-green-900/30 flex items-center justify-center">
              <ClipboardIcon size={16} className="text-green-500" />
            </div>
            <div>
              <p className="text-sm font-medium text-dark-700 dark:text-dark-200">
                Clear clipboard
              </p>
              <p className="text-xs text-dark-500 dark:text-dark-400">
                Auto-clear copied passwords
              </p>
            </div>
          </div>
          <Toggle
            checked={security.clearClipboardEnabled}
            onChange={(checked) => updateSecurity({ clearClipboardEnabled: checked })}
            size="sm"
          />
        </div>

        {security.clearClipboardEnabled && (
          <div className="ml-11 grid grid-cols-3 gap-2">
            {CLIPBOARD_TIMEOUT_OPTIONS.filter(o => o.value > 0).map((option) => (
              <button
                key={option.value}
                onClick={() => updateSecurity({ clipboardTimeout: option.value })}
                className={cn(
                  'px-2 py-1.5 rounded-lg text-xs font-medium transition-colors',
                  security.clipboardTimeout === option.value
                    ? 'bg-primary-500 text-white'
                    : 'bg-dark-100 dark:bg-dark-600 text-dark-600 dark:text-dark-300 hover:bg-dark-200 dark:hover:bg-dark-500'
                )}
              >
                {option.label}
              </button>
            ))}
          </div>
        )}

        <div className="h-px bg-dark-100 dark:bg-dark-700" />

        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-purple-100 dark:bg-purple-900/30 flex items-center justify-center">
              <EyeIcon size={16} className="text-purple-500" />
            </div>
            <div>
              <p className="text-sm font-medium text-dark-700 dark:text-dark-200">
                Show strength
              </p>
              <p className="text-xs text-dark-500 dark:text-dark-400">
                Display password strength indicators
              </p>
            </div>
          </div>
          <Toggle
            checked={security.showPasswordStrength}
            onChange={(checked) => updateSecurity({ showPasswordStrength: checked })}
            size="sm"
          />
        </div>

        <div className="h-px bg-dark-100 dark:bg-dark-700" />

        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-amber-100 dark:bg-amber-900/30 flex items-center justify-center">
              <ShieldIcon size={16} className="text-amber-500" />
            </div>
            <div>
              <p className="text-sm font-medium text-dark-700 dark:text-dark-200">
                Require password for export
              </p>
              <p className="text-xs text-dark-500 dark:text-dark-400">
                Verify master password before export
              </p>
            </div>
          </div>
          <Toggle
            checked={security.requirePasswordForExport}
            onChange={(checked) => updateSecurity({ requirePasswordForExport: checked })}
            size="sm"
          />
        </div>
      </div>
    </Card>
  )
}

function ClipboardIcon({ size, className }: { size: number; className?: string }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
    >
      <path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2" />
      <rect x="8" y="2" width="8" height="4" rx="1" ry="1" />
    </svg>
  )
}