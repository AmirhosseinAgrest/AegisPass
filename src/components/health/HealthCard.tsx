import React from 'react'
import { cn } from '../../utils/cn'

interface HealthCardProps {
  title: string
  value: number | string
  subtitle?: string
  icon: React.ReactNode
  color: 'green' | 'yellow' | 'orange' | 'red' | 'blue' | 'purple'
  onClick?: () => void
}

export function HealthCard({ title, value, subtitle, icon, color, onClick }: HealthCardProps) {
  const colorClasses = {
    green: 'from-green-500 to-emerald-500 shadow-green-500/25',
    yellow: 'from-yellow-500 to-orange-500 shadow-yellow-500/25',
    orange: 'from-orange-500 to-red-500 shadow-orange-500/25',
    red: 'from-red-500 to-red-600 shadow-red-500/25',
    blue: 'from-blue-500 to-primary-500 shadow-blue-500/25',
    purple: 'from-purple-500 to-pink-500 shadow-purple-500/25',
  }

  return (
    <button
      onClick={onClick}
      disabled={!onClick}
      className={cn(
        'w-full p-4 rounded-2xl bg-white dark:bg-dark-800 border border-dark-100 dark:border-dark-700',
        'transition-all duration-200 text-left',
        onClick && 'hover:shadow-lg hover:border-dark-200 dark:hover:border-dark-600 cursor-pointer active:scale-98'
      )}
    >
      <div className="flex items-start gap-3">
        <div className={cn(
          'w-10 h-10 rounded-xl bg-gradient-to-br flex items-center justify-center shadow-lg',
          colorClasses[color]
        )}>
          {icon}
        </div>
        <div className="flex-1 min-w-0">
          <p className="text-xs font-medium text-dark-500 dark:text-dark-400 uppercase tracking-wider">
            {title}
          </p>
          <p className="text-2xl font-bold text-dark-900 dark:text-dark-100">
            {value}
          </p>
          {subtitle && (
            <p className="text-xs text-dark-500 dark:text-dark-400 mt-0.5">
              {subtitle}
            </p>
          )}
        </div>
      </div>
    </button>
  )
}