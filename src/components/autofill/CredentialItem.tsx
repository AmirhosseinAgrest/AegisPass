
import { AutofillCredential } from '../../types'
import { cn } from '../../utils/cn'
import { GlobeIcon, UserIcon } from '../icons/Icons'

interface CredentialItemProps {
  credential: AutofillCredential
  onSelect: (credential: AutofillCredential) => void
  isSelected?: boolean
}

export function CredentialItem({ credential, onSelect, isSelected }: CredentialItemProps) {
  const getFaviconUrl = (url: string): string => {
    try {
      const domain = new URL(url).hostname
      return `https://www.google.com/s2/favicons?domain=${domain}&sz=32`
    } catch {
      return ''
    }
  }

  return (
    <button
      onClick={() => onSelect(credential)}
      className={cn(
        'w-full flex items-center gap-3 p-3 rounded-xl transition-all duration-200 text-left',
        isSelected
          ? 'bg-primary-50 dark:bg-primary-900/20 border-2 border-primary-500'
          : 'bg-dark-50 dark:bg-dark-700/50 hover:bg-dark-100 dark:hover:bg-dark-700 border-2 border-transparent'
      )}
    >
      <div className="w-10 h-10 rounded-xl bg-white dark:bg-dark-600 flex items-center justify-center overflow-hidden shadow-sm">
        {credential.url ? (
          <img
            src={getFaviconUrl(credential.url)}
            alt=""
            className="w-6 h-6"
            onError={(e) => {
              (e.target as HTMLImageElement).style.display = 'none'
            }}
          />
        ) : null}
        <GlobeIcon size={20} className="text-dark-400 absolute" />
      </div>

      <div className="flex-1 min-w-0">
        <p className="font-medium text-dark-900 dark:text-dark-100 truncate text-sm">
          {credential.title}
        </p>
        <div className="flex items-center gap-1.5 text-xs text-dark-500 dark:text-dark-400">
          <UserIcon size={12} />
          <span className="truncate">{credential.username}</span>
        </div>
      </div>

      <div className={cn(
        'w-2 h-2 rounded-full',
        isSelected ? 'bg-primary-500' : 'bg-dark-300 dark:bg-dark-500'
      )} />
    </button>
  )
}