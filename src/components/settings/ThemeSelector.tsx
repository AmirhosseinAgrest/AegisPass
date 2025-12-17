import React from 'react'
import { Theme } from '../../types'
import { useApp } from '../../hooks/useApp'
import { Card } from '../common/Card'
import { SunIcon, MoonIcon, SettingsIcon } from '../icons/Icons'
import { cn } from '../../utils/cn'

export function ThemeSelector() {
  const { state, updateSettings } = useApp()

  const themes: { id: Theme; label: string; icon: React.ReactNode }[] = [
    { id: 'light', label: 'Light', icon: <SunIcon size={18} /> },
    { id: 'dark', label: 'Dark', icon: <MoonIcon size={18} /> },
    { id: 'system', label: 'System', icon: <SettingsIcon size={18} /> },
  ]

  return (
    <Card>
      <h3 className="text-sm font-semibold text-dark-900 dark:text-dark-100 mb-4">
        Appearance
      </h3>
      <div className="grid grid-cols-3 gap-2">
        {themes.map((theme) => (
          <button
            key={theme.id}
            onClick={() => updateSettings({ theme: theme.id })}
            className={cn(
              'flex flex-col items-center gap-2 p-3 rounded-xl transition-all duration-200',
              state.settings.theme === theme.id
                ? 'bg-primary-500 text-white shadow-lg shadow-primary-500/30'
                : 'bg-dark-100 dark:bg-dark-700 text-dark-600 dark:text-dark-300 hover:bg-dark-200 dark:hover:bg-dark-600'
            )}
          >
            {theme.icon}
            <span className="text-xs font-medium">{theme.label}</span>
          </button>
        ))}
      </div>
    </Card>
  )
}