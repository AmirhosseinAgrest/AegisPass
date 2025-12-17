
import { GeneratorSettings } from '../../types'
import { Card } from '../common/Card'
import { Slider } from '../common/Slider'
import { Toggle } from '../common/Toggle'
import { cn } from '../../utils/cn'

interface PassphraseOptionsProps {
  settings: GeneratorSettings
  onChange: (settings: GeneratorSettings) => void
}

const SEPARATORS = [
  { value: '-', label: 'Dash', display: '-' },
  { value: '.', label: 'Dot', display: '.' },
  { value: '_', label: 'Underscore', display: '_' },
  { value: ' ', label: 'Space', display: '␣' },
  { value: '', label: 'None', display: '∅' },
]

export function PassphraseOptions({ settings, onChange }: PassphraseOptionsProps) {
  const updateSetting = <K extends keyof GeneratorSettings>(
    key: K,
    value: GeneratorSettings[K]
  ) => {
    onChange({ ...settings, [key]: value })
  }

  if (!settings.passphraseMode) {
    return null
  }

  return (
    <div className="space-y-4">
      <Card>
        <h3 className="text-sm font-semibold text-dark-900 dark:text-dark-100 mb-4">
          Word Count
        </h3>
        <Slider
          value={settings.passphraseLength}
          onChange={(value) => updateSetting('passphraseLength', value)}
          min={3}
          max={8}
          step={1}
        />
        <div className="flex justify-between mt-2 text-xs text-dark-500 dark:text-dark-400">
          <span>3 words</span>
          <span>Recommended: 4-6</span>
          <span>8 words</span>
        </div>
      </Card>

      <Card>
        <h3 className="text-sm font-semibold text-dark-900 dark:text-dark-100 mb-3">
          Word Separator
        </h3>
        <div className="grid grid-cols-5 gap-2">
          {SEPARATORS.map((sep) => (
            <button
              key={sep.value}
              onClick={() => updateSetting('passphraseSeparator', sep.value)}
              className={cn(
                'flex flex-col items-center gap-1 p-2 rounded-xl transition-all duration-200',
                settings.passphraseSeparator === sep.value
                  ? 'bg-primary-500 text-white shadow-lg shadow-primary-500/30'
                  : 'bg-dark-100 dark:bg-dark-700 text-dark-600 dark:text-dark-300 hover:bg-dark-200 dark:hover:bg-dark-600'
              )}
            >
              <span className="text-lg font-mono">{sep.display}</span>
              <span className="text-[10px]">{sep.label}</span>
            </button>
          ))}
        </div>
      </Card>

      <Card>
        <h3 className="text-sm font-semibold text-dark-900 dark:text-dark-100 mb-3">
          Passphrase Options
        </h3>
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-dark-700 dark:text-dark-200">
                Capitalize Words
              </p>
              <p className="text-xs text-dark-500 dark:text-dark-400">
                First letter of each word
              </p>
            </div>
            <Toggle
              checked={settings.passphraseCapitalize}
              onChange={(checked) => updateSetting('passphraseCapitalize', checked)}
              size="sm"
            />
          </div>
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-dark-700 dark:text-dark-200">
                Include Number
              </p>
              <p className="text-xs text-dark-500 dark:text-dark-400">
                Add random number at end
              </p>
            </div>
            <Toggle
              checked={settings.passphraseIncludeNumber}
              onChange={(checked) => updateSetting('passphraseIncludeNumber', checked)}
              size="sm"
            />
          </div>
        </div>
      </Card>
    </div>
  )
}