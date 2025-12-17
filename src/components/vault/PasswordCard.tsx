import { useState } from 'react'
import { PasswordEntry, getCategoryInfo } from '../../types'
import { cn } from '../../utils/cn'
import { Card } from '../common/Card'
import { IconButton } from '../common/IconButton'
import {
  CopyIcon,
  CheckIcon,
  EyeIcon,
  EyeOffIcon,
  EditIcon,
  TrashIcon,
  GlobeIcon,
  UserIcon,
  KeyIcon
} from '../icons/Icons'
import { useToast } from '../../hooks/useToast'

interface PasswordCardProps {
  entry: PasswordEntry
  onEdit: (entry: PasswordEntry) => void
  onDelete: (id: string) => void
  onToggleFavorite: (id: string) => void
  onAutofill?: (entry: PasswordEntry) => void
  showAutofill?: boolean
}

export function PasswordCard({ 
  entry, 
  onEdit, 
  onDelete, 
  onAutofill,
  showAutofill = false 
}: PasswordCardProps) {
  const { addToast } = useToast()
  const [showPassword, setShowPassword] = useState(false)
  const [copiedField, setCopiedField] = useState<'username' | 'password' | null>(null)

  const categoryInfo = getCategoryInfo(entry.category)

  const handleCopy = async (value: string, field: 'username' | 'password') => {
    try {
      await navigator.clipboard.writeText(value)
      setCopiedField(field)
      addToast({
        type: 'success',
        message: `${field === 'username' ? 'Username' : 'Password'} copied!`,
        duration: 2000
      })
      setTimeout(() => setCopiedField(null), 2000)
    } catch {
      addToast({
        type: 'error',
        message: 'Failed to copy',
        duration: 2000
      })
    }
  }

  const getFaviconUrl = (url: string): string => {
    try {
      const domain = new URL(url).hostname
      return `https://www.google.com/s2/favicons?domain=${domain}&sz=32`
    } catch {
      return ''
    }
  }

  const handleAutofill = async () => {
    if (!onAutofill) return
    onAutofill(entry)
  }

  return (
    <Card className="animate-fade-in" hover>
      <div className="flex items-start gap-3">
        <div className="relative shrink-0">
          {entry.url ? (
            <div className="w-10 h-10 rounded-xl bg-dark-100 dark:bg-dark-700 flex items-center justify-center overflow-hidden">
              <img
                src={getFaviconUrl(entry.url)}
                alt=""
                className="w-6 h-6"
                onError={(e) => {
                  (e.target as HTMLImageElement).style.display = 'none'
                }}
              />
              <GlobeIcon size={20} className="text-dark-400 absolute" />
            </div>
          ) : (
            <div className="w-10 h-10 rounded-xl bg-dark-100 dark:bg-dark-700 flex items-center justify-center">
              <GlobeIcon size={20} className="text-dark-400" />
            </div>
          )}
          {entry.favorite && (
            <div className="absolute -top-1 -right-1 w-4 h-4 bg-yellow-400 rounded-full flex items-center justify-center">
              <span className="text-[10px]">★</span>
            </div>
          )}
        </div>

        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-1">
            <h3 className="font-semibold text-dark-900 dark:text-dark-100 truncate">
              {entry.title}
            </h3>
            <span className={cn(
              'shrink-0 text-[10px] font-medium px-2 py-0.5 rounded-full text-white',
              categoryInfo.color
            )}>
              {categoryInfo.label}
            </span>
          </div>

          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <UserIcon size={14} className="text-dark-400 shrink-0" />
              <span className="text-sm text-dark-600 dark:text-dark-300 truncate flex-1">
                {entry.username}
              </span>
              <IconButton
                size="sm"
                onClick={() => handleCopy(entry.username, 'username')}
                tooltip="Copy username"
              >
                {copiedField === 'username' ? (
                  <CheckIcon size={14} className="text-green-500" />
                ) : (
                  <CopyIcon size={14} />
                )}
              </IconButton>
            </div>

            <div className="flex items-center gap-2">
              <span className="w-3.5 h-3.5 flex items-center justify-center text-dark-400 shrink-0">•</span>
              <span className="text-sm font-mono text-dark-600 dark:text-dark-300 truncate flex-1">
                {showPassword ? entry.password : '••••••••••••'}
              </span>
              <IconButton
                size="sm"
                onClick={() => setShowPassword(!showPassword)}
                tooltip={showPassword ? 'Hide' : 'Show'}
              >
                {showPassword ? <EyeOffIcon size={14} /> : <EyeIcon size={14} />}
              </IconButton>
              <IconButton
                size="sm"
                onClick={() => handleCopy(entry.password, 'password')}
                tooltip="Copy password"
              >
                {copiedField === 'password' ? (
                  <CheckIcon size={14} className="text-green-500" />
                ) : (
                  <CopyIcon size={14} />
                )}
              </IconButton>
            </div>
          </div>
        </div>

        <div className="flex flex-col gap-1 shrink-0">
          {showAutofill && onAutofill && (
            <IconButton 
              size="sm" 
              variant="primary"
              onClick={handleAutofill} 
              tooltip="Autofill"
            >
              <KeyIcon size={14} />
            </IconButton>
          )}
          <IconButton size="sm" onClick={() => onEdit(entry)} tooltip="Edit">
            <EditIcon size={14} />
          </IconButton>
          <IconButton size="sm" variant="danger" onClick={() => onDelete(entry.id)} tooltip="Delete">
            <TrashIcon size={14} />
          </IconButton>
        </div>
      </div>

      {entry.url && (
        <a
          href={entry.url}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-3 flex items-center gap-1.5 text-xs text-primary-500 hover:text-primary-600 transition-colors truncate"
        >
          <GlobeIcon size={12} />
          {entry.url}
        </a>
      )}
    </Card>
  )
}