
import { cn } from '../../utils/cn'
import { GeneratorSettings } from '../../types'
import { Slider } from '../common/Slider'
import { Toggle } from '../common/Toggle'
import { Card } from '../common/Card'

interface GeneratorOptionsProps {
  settings: GeneratorSettings
  onChange: (settings: GeneratorSettings) => void
}

interface OptionItemProps {
  label: string
  description?: string
  checked: boolean
  onChange: (checked: boolean) => void
  disabled?: boolean
}

function OptionItem({ label, description, checked, onChange, disabled }: OptionItemProps) {
  return (
    <div className={cn(
      'flex items-center justify-between py-2',
      disabled && 'opacity-50'
    )}>
      <div>
        <p className="text-sm font-medium text-dark-700 dark:text-dark-200">
          {label}
        </p>
        {description && (
          <p className="text-xs text-dark-500 dark:text-dark-400">
            {description}
          </p>
        )}
      </div>
      <Toggle checked={checked} onChange={onChange} disabled={disabled} size="sm" />
    </div>
  )
}

export function GeneratorOptions({ settings, onChange }: GeneratorOptionsProps) {
  const updateSetting = <K extends keyof GeneratorSettings>(
    key: K,
    value: GeneratorSettings[K]
  ) => {
    onChange({ ...settings, [key]: value })
  }

  const isRandomMode = !settings.passphraseMode && !settings.pronounceable

  return (
    <div className="space-y-4">
      <Card>
        <h3 className="text-sm font-semibold text-dark-900 dark:text-dark-100 mb-4">
          Password Length
        </h3>
        <Slider
          value={settings.length}
          onChange={(value) => updateSetting('length', value)}
          min={8}
          max={64}
          step={1}
        />
        <div className="flex justify-between mt-2 text-xs text-dark-500 dark:text-dark-400">
          <span>8</span>
          <span>Recommended: 16-24</span>
          <span>64</span>
        </div>
      </Card>

      <Card>
        <h3 className="text-sm font-semibold text-dark-900 dark:text-dark-100 mb-3">
          Generation Mode
        </h3>
        <div className="grid grid-cols-3 gap-2">
          {[
            { id: 'random', label: 'Random', description: 'Maximum security' },
            { id: 'pronounceable', label: 'Pronounce', description: 'Easier to remember' },
            { id: 'passphrase', label: 'Passphrase', description: 'Word-based' },
          ].map((mode) => {
            const isActive =
              (mode.id === 'random' && isRandomMode) ||
              (mode.id === 'pronounceable' && settings.pronounceable) ||
              (mode.id === 'passphrase' && settings.passphraseMode)

            return (
              <button
                key={mode.id}
                onClick={() => {
                  if (mode.id === 'random') {
                    updateSetting('pronounceable', false)
                    updateSetting('passphraseMode', false)
                  } else if (mode.id === 'pronounceable') {
                    updateSetting('pronounceable', true)
                    updateSetting('passphraseMode', false)
                  } else {
                    updateSetting('passphraseMode', true)
                    updateSetting('pronounceable', false)
                  }
                }}
                className={cn(
                  'flex flex-col items-center gap-1 p-3 rounded-xl text-center transition-all duration-200',
                  isActive
                    ? 'bg-primary-500 text-white shadow-lg shadow-primary-500/30'
                    : 'bg-dark-100 dark:bg-dark-700 text-dark-600 dark:text-dark-300 hover:bg-dark-200 dark:hover:bg-dark-600'
                )}
              >
                <span className="text-sm font-medium">{mode.label}</span>
                <span className={cn(
                  'text-[10px]',
                  isActive ? 'text-white/80' : 'text-dark-500 dark:text-dark-400'
                )}>
                  {mode.description}
                </span>
              </button>
            )
          })}
        </div>
      </Card>

      {!settings.passphraseMode && (
        <Card>
          <h3 className="text-sm font-semibold text-dark-900 dark:text-dark-100 mb-3">
            Character Sets
          </h3>
          <div className="space-y-1">
            <OptionItem
              label="Lowercase (a-z)"
              checked={settings.lowercase}
              onChange={(checked) => updateSetting('lowercase', checked)}
            />
            <OptionItem
              label="Uppercase (A-Z)"
              checked={settings.uppercase}
              onChange={(checked) => updateSetting('uppercase', checked)}
            />
            <OptionItem
              label="Numbers (0-9)"
              checked={settings.numbers}
              onChange={(checked) => updateSetting('numbers', checked)}
            />
            <OptionItem
              label="Symbols (!@#$%...)"
              checked={settings.symbols}
              onChange={(checked) => updateSetting('symbols', checked)}
              disabled={settings.pronounceable}
            />
          </div>
        </Card>
      )}

      {!settings.passphraseMode && (
        <Card>
          <h3 className="text-sm font-semibold text-dark-900 dark:text-dark-100 mb-3">
            Advanced Options
          </h3>
          <OptionItem
            label="Avoid Ambiguous"
            description="Exclude I, l, 1, O, 0"
            checked={settings.avoidAmbiguous}
            onChange={(checked) => updateSetting('avoidAmbiguous', checked)}
          />
        </Card>
      )}
    </div>
  )
}