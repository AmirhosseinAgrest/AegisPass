
import { useVault } from '../../hooks/useVault'
import { Card } from '../common/Card'
import { VaultIcon, AlertIcon } from '../icons/Icons'
import { cn } from '../../utils/cn'

export function VaultStats() {
  const { getVaultStats } = useVault()
  const stats = getVaultStats()

  const statItems = [
    {
      label: 'Total Passwords',
      value: stats.totalPasswords,
      color: 'text-primary-500',
      bgColor: 'bg-primary-100 dark:bg-primary-900/30'
    },
    {
      label: 'Favorites',
      value: stats.favoriteCount,
      color: 'text-yellow-500',
      bgColor: 'bg-yellow-100 dark:bg-yellow-900/30'
    },
    {
      label: 'Weak Passwords',
      value: stats.weakPasswords,
      color: stats.weakPasswords > 0 ? 'text-red-500' : 'text-green-500',
      bgColor: stats.weakPasswords > 0 ? 'bg-red-100 dark:bg-red-900/30' : 'bg-green-100 dark:bg-green-900/30'
    },
    {
      label: 'Outdated (90+ days)',
      value: stats.oldPasswords,
      color: stats.oldPasswords > 0 ? 'text-amber-500' : 'text-green-500',
      bgColor: stats.oldPasswords > 0 ? 'bg-amber-100 dark:bg-amber-900/30' : 'bg-green-100 dark:bg-green-900/30'
    }
  ]

  return (
    <Card>
      <div className="flex items-center gap-3 mb-4">
        <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-primary-500 to-purple-600 flex items-center justify-center">
          <VaultIcon size={16} className="text-white" />
        </div>
        <h3 className="text-sm font-semibold text-dark-900 dark:text-dark-100">
          Vault Statistics
        </h3>
      </div>

      <div className="grid grid-cols-2 gap-3">
        {statItems.map((item, index) => (
          <div
            key={index}
            className={cn('p-3 rounded-xl', item.bgColor)}
          >
            <p className={cn('text-2xl font-bold', item.color)}>
              {item.value}
            </p>
            <p className="text-xs text-dark-600 dark:text-dark-400">
              {item.label}
            </p>
          </div>
        ))}
      </div>

      {(stats.weakPasswords > 0 || stats.duplicatePasswords > 0) && (
        <div className="mt-4 p-3 bg-amber-50 dark:bg-amber-900/20 rounded-xl">
          <div className="flex items-start gap-2">
            <AlertIcon size={16} className="text-amber-500 shrink-0 mt-0.5" />
            <div className="text-xs text-amber-700 dark:text-amber-300">
              {stats.weakPasswords > 0 && (
                <p>You have {stats.weakPasswords} weak password{stats.weakPasswords > 1 ? 's' : ''}. Consider updating them.</p>
              )}
              {stats.duplicatePasswords > 0 && (
                <p className="mt-1">You have {stats.duplicatePasswords} reused password{stats.duplicatePasswords > 1 ? 's' : ''}. Use unique passwords for each account.</p>
              )}
            </div>
          </div>
        </div>
      )}
    </Card>
  )
}