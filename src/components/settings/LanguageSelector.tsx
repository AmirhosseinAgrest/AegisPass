import { useState } from 'react'
import { Language, LANGUAGES } from '../../types'
import { useApp } from '../../hooks/useApp'
import { Card } from '../common/Card'
import { Modal } from '../common/Modal'
import { ChevronDownIcon, GlobeIcon, CheckIcon } from '../icons/Icons'
import { cn } from '../../utils/cn'

export function LanguageSelector() {
  const { state, updateSettings } = useApp()
  const [isOpen, setIsOpen] = useState(false)

  const currentLang = LANGUAGES.find(l => l.id === state.settings.language) || LANGUAGES[0]

  const handleSelect = (lang: Language) => {
    updateSettings({ language: lang })
    setIsOpen(false)
  }

  return (
    <>
      <Card>
        <h3 className="text-sm font-semibold text-dark-900 dark:text-dark-100 mb-4">
          Language
        </h3>
        <button
          onClick={() => setIsOpen(true)}
          className="w-full flex items-center justify-between p-3 rounded-xl bg-dark-100 dark:bg-dark-700 hover:bg-dark-200 dark:hover:bg-dark-600 transition-colors"
        >
          <div className="flex items-center gap-3">
            <GlobeIcon size={18} className="text-dark-500" />
            <div className="text-left">
              <p className="text-sm font-medium text-dark-900 dark:text-dark-100">
                {currentLang.label}
              </p>
              <p className="text-xs text-dark-500 dark:text-dark-400">
                {currentLang.native}
              </p>
            </div>
          </div>
          <ChevronDownIcon size={18} className="text-dark-400" />
        </button>
      </Card>

      <Modal isOpen={isOpen} onClose={() => setIsOpen(false)} title="Select Language">
        <div className="space-y-2 max-h-64 overflow-y-auto">
          {LANGUAGES.map((lang) => (
            <button
              key={lang.id}
              onClick={() => handleSelect(lang.id)}
              className={cn(
                'w-full flex items-center justify-between p-3 rounded-xl transition-colors',
                state.settings.language === lang.id
                  ? 'bg-primary-50 dark:bg-primary-900/20 border-2 border-primary-500'
                  : 'bg-dark-50 dark:bg-dark-700 hover:bg-dark-100 dark:hover:bg-dark-600 border-2 border-transparent'
              )}
            >
              <div className="text-left">
                <p className="text-sm font-medium text-dark-900 dark:text-dark-100">
                  {lang.label}
                </p>
                <p className="text-xs text-dark-500 dark:text-dark-400">
                  {lang.native}
                </p>
              </div>
              {state.settings.language === lang.id && (
                <CheckIcon size={18} className="text-primary-500" />
              )}
            </button>
          ))}
        </div>
      </Modal>
    </>
  )
}