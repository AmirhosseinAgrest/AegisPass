import { Button } from '../common/Button'
import { PlusIcon } from '../icons/Icons'

interface NotesEmptyStateProps {
  onAdd: () => void
}

export function NotesEmptyState({ onAdd }: NotesEmptyStateProps) {
  return (
    <div className="flex flex-col items-center justify-center py-12 text-center animate-fade-in">
      <div className="relative mb-6">
        <div className="absolute inset-0 bg-gradient-to-br from-amber-400 to-orange-500 blur-2xl opacity-30" />
        <div className="relative w-20 h-20 bg-gradient-to-br from-amber-500 to-orange-600 rounded-3xl flex items-center justify-center shadow-2xl">
          <span className="text-3xl">📝</span>
        </div>
      </div>

      <h3 className="text-lg font-semibold text-dark-900 dark:text-dark-100 mb-2">
        No secure notes yet
      </h3>
      <p className="text-sm text-dark-500 dark:text-dark-400 max-w-xs mb-6">
        Store sensitive information like recovery codes, PINs, or private notes securely encrypted.
      </p>
      <Button onClick={onAdd} icon={<PlusIcon size={18} />}>
        Create First Note
      </Button>
    </div>
  )
}