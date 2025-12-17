import { SearchIcon, XIcon } from '../icons/Icons'
import { cn } from '../../utils/cn'

interface SearchBarProps {
  value: string
  onChange: (value: string) => void
  placeholder?: string
}

export function SearchBar({ value, onChange, placeholder = 'Search passwords...' }: SearchBarProps) {
  return (
    <div className="relative">
      <SearchIcon
        size={18}
        className="absolute left-3 top-1/2 -translate-y-1/2 text-dark-400 dark:text-dark-500"
      />
      <input
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className={cn(
          'w-full pl-10 pr-10 py-2.5 rounded-xl border bg-white dark:bg-dark-800',
          'text-dark-900 dark:text-dark-100 placeholder-dark-400 dark:placeholder-dark-500',
          'border-dark-200 dark:border-dark-600 hover:border-dark-300 dark:hover:border-dark-500',
          'focus:outline-none focus:ring-2 focus:ring-primary-500/50 focus:border-primary-500',
          'transition-all duration-200'
        )}
      />
      {value && (
        <button
          onClick={() => onChange('')}
          className="absolute right-3 top-1/2 -translate-y-1/2 text-dark-400 hover:text-dark-600 dark:text-dark-500 dark:hover:text-dark-300 transition-colors"
        >
          <XIcon size={16} />
        </button>
      )}
    </div>
  )
}