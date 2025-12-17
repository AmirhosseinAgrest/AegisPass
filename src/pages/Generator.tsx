import { useState, useEffect, useCallback } from 'react'
import { GeneratorSettings, StrengthResult } from '../types'
import { generatePassword, getDefaultGeneratorSettings } from '../utils/generator'
import { analyzePassword } from '../utils/strength'
import { PasswordDisplay } from '../components/generator/PasswordDisplay'
import { StrengthMeter } from '../components/generator/StrengthMeter'
import { GeneratorOptions } from '../components/generator/GeneratorOptions'
import { PassphraseOptions } from '../components/generator/PassphraseOptions'
import { Card } from '../components/common/Card'
import { useToast } from '../hooks/useToast'
import { ChevronDownIcon } from '../components/icons/Icons'
import { cn } from '../utils/cn'

export function Generator() {
  const { addToast } = useToast()
  const [password, setPassword] = useState('')
  const [settings, setSettings] = useState<GeneratorSettings>(getDefaultGeneratorSettings())
  const [strength, setStrength] = useState<StrengthResult | null>(null)
  const [copied, setCopied] = useState(false)
  const [showOptions, setShowOptions] = useState(false)
  const [history, setHistory] = useState<string[]>([])

  const handleGenerate = useCallback(() => {
    const newPassword = generatePassword(settings)
    setPassword(newPassword)
    setCopied(false)
    
    setHistory((prev) => {
      const updated = [newPassword, ...prev.filter((p) => p !== newPassword)]
      return updated.slice(0, 10)
    })
  }, [settings])

  useEffect(() => {
    handleGenerate()
  }, [])

  useEffect(() => {
    if (password) {
      const result = analyzePassword(password, settings)
      setStrength(result)
    }
  }, [password, settings])

  const handleCopy = useCallback(async () => {
    if (!password) return

    try {
      await navigator.clipboard.writeText(password)
      setCopied(true)
      addToast({
        type: 'success',
        message: 'Password copied to clipboard!',
        duration: 2000
      })

      setTimeout(() => setCopied(false), 2000)
    } catch {
      addToast({
        type: 'error',
        message: 'Failed to copy password',
        duration: 3000
      })
    }
  }, [password, addToast])

  const handleSettingsChange = useCallback((newSettings: GeneratorSettings) => {
    setSettings(newSettings)
  }, [])

  useEffect(() => {
    if (settings) {
      handleGenerate()
    }
  }, [settings.passphraseMode, settings.pronounceable])

  return (
    <div className="p-4 pb-6 space-y-4 animate-fade-in">
      <PasswordDisplay
        password={password}
        strength={strength}
        onGenerate={handleGenerate}
        onCopy={handleCopy}
        copied={copied}
      />

      <Card>
        <StrengthMeter strength={strength} showDetails={true} />
      </Card>

      <button
        onClick={() => setShowOptions(!showOptions)}
        className="w-full flex items-center justify-between p-4 bg-white dark:bg-dark-800 rounded-2xl border border-dark-100 dark:border-dark-700 transition-all duration-200 hover:border-dark-200 dark:hover:border-dark-600"
      >
        <span className="text-sm font-semibold text-dark-900 dark:text-dark-100">
          Generator Options
        </span>
        <ChevronDownIcon
          size={20}
          className={cn(
            'text-dark-500 transition-transform duration-200',
            showOptions && 'rotate-180'
          )}
        />
      </button>

      <div className={cn(
        'overflow-hidden transition-all duration-300',
        showOptions ? 'max-h-[2000px] opacity-100' : 'max-h-0 opacity-0'
      )}>
        <div className="space-y-4 pt-2">
          <GeneratorOptions settings={settings} onChange={handleSettingsChange} />
          <PassphraseOptions settings={settings} onChange={handleSettingsChange} />
        </div>
      </div>

      {history.length > 1 && (
        <Card>
          <h3 className="text-sm font-semibold text-dark-900 dark:text-dark-100 mb-3">
            Recent Passwords
          </h3>
          <div className="space-y-2 max-h-32 overflow-y-auto scrollbar-hide">
            {history.slice(1, 6).map((pwd, index) => (
              <button
                key={index}
                onClick={() => {
                  setPassword(pwd)
                  setCopied(false)
                }}
                className="w-full flex items-center justify-between p-2 rounded-lg bg-dark-50 dark:bg-dark-700/50 hover:bg-dark-100 dark:hover:bg-dark-700 transition-colors text-left"
              >
                <span className="font-mono text-xs text-dark-600 dark:text-dark-300 truncate max-w-[280px]">
                  {pwd}
                </span>
              </button>
            ))}
          </div>
        </Card>
      )}
    </div>
  )
}