import React from 'react'
import { cn } from '../../utils/cn'
import { useApp } from '../../hooks/useApp'
import { Page } from '../../types'
import { KeyIcon, VaultIcon, SettingsIcon, ShieldIcon } from '../icons/Icons'

interface NavItem {
  id: Page
  label: string
  icon: React.ReactNode
}

const navItems: NavItem[] = [
  { id: 'generator', label: 'Generate', icon: <KeyIcon size={20} /> },
  { id: 'vault', label: 'Vault', icon: <VaultIcon size={20} /> },
  { id: 'health', label: 'Health', icon: <ShieldIcon size={20} /> },
  { id: 'notes', label: 'Notes', icon: <span className="text-lg">📝</span> },
  { id: 'settings', label: 'Settings', icon: <SettingsIcon size={20} /> },
]

export function Navigation() {
  const { state, setCurrentPage } = useApp()

  return (
    <nav className="flex items-center justify-around px-1 py-2 bg-white/80 dark:bg-dark-800/80 backdrop-blur-xl border-t border-dark-100 dark:border-dark-700">
      {navItems.map((item) => {
        const isActive = state.currentPage === item.id
        return (
          <button
            key={item.id}
            onClick={() => setCurrentPage(item.id)}
            className={cn(
              'flex flex-col items-center gap-0.5 px-3 py-1.5 rounded-xl transition-all duration-200',
              isActive
                ? 'text-primary-500 bg-primary-50 dark:bg-primary-900/20'
                : 'text-dark-400 dark:text-dark-500 hover:text-dark-600 dark:hover:text-dark-300 hover:bg-dark-50 dark:hover:bg-dark-700/50'
            )}
          >
            <span className={cn(isActive && 'animate-bounce-soft')}>{item.icon}</span>
            <span className="text-[10px] font-medium">{item.label}</span>
          </button>
        )
      })}
    </nav>
  )
}