
import { VaultIcon, PlusIcon } from '../icons/Icons'
import { Button } from '../common/Button'

interface EmptyStateProps {
  onAdd: () => void
  hasFilters?: boolean
}

export function EmptyState({ onAdd, hasFilters = false }: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center justify-center py-12 text-center animate-fade-in">
      <div className="relative mb-6">
        <div className="absolute inset-0 bg-gradient-to-br from-primary-400 to-purple-500 blur-2xl opacity-30" />
        <div className="relative w-20 h-20 bg-gradient-to-br from-primary-500 to-purple-600 rounded-3xl flex items-center justify-center shadow-2xl">
          <VaultIcon size={36} className="text-white" />
        </div>
      </div>

      {hasFilters ? (
        <>
          <h3 className="text-lg font-semibold text-dark-900 dark:text-dark-100 mb-2">
            No matches found
          </h3>
          <p className="text-sm text-dark-500 dark:text-dark-400 max-w-xs mb-6">
            Try adjusting your search or filter to find what you're looking for.
          </p>
        </>
      ) : (
        <>
          <h3 className="text-lg font-semibold text-dark-900 dark:text-dark-100 mb-2">
            Your vault is empty
          </h3>
          <p className="text-sm text-dark-500 dark:text-dark-400 max-w-xs mb-6">
            Start by adding your first password. All entries are encrypted and stored securely.
          </p>
          <Button onClick={onAdd} icon={<PlusIcon size={18} />}>
            Add First Password
          </Button>
        </>
      )}
    </div>
  )
}