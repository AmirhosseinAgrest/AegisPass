import { SecureNote, getNoteColorInfo } from '../../types'
import { cn } from '../../utils/cn'
import { IconButton } from '../common/IconButton'
import { TrashIcon } from '../icons/Icons'

interface NoteCardProps {
  note: SecureNote
  onEdit: (note: SecureNote) => void
  onDelete: (id: string) => void
  onTogglePin: (id: string) => void
}

export function NoteCard({ note, onEdit, onDelete, onTogglePin }: NoteCardProps) {
  const colorInfo = getNoteColorInfo(note.color)
  const formattedDate = new Date(note.updatedAt).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric'
  })

  return (
    <div
      className={cn(
        'p-4 rounded-2xl border transition-all duration-200 hover:shadow-lg cursor-pointer group',
        colorInfo.bg,
        colorInfo.border
      )}
      onClick={() => onEdit(note)}
    >
      <div className="flex items-start justify-between gap-2 mb-2">
        <div className="flex items-center gap-2 flex-1 min-w-0">
          {note.pinned && (
            <span className="text-amber-500 text-sm">📌</span>
          )}
          <h3 className="font-semibold text-dark-900 dark:text-dark-100 truncate text-sm">
            {note.title || 'Untitled'}
          </h3>
        </div>
        <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
          <IconButton
            size="sm"
            onClick={(e) => {
              e.stopPropagation()
              onTogglePin(note.id)
            }}
            tooltip={note.pinned ? 'Unpin' : 'Pin'}
          >
            <span className="text-xs">{note.pinned ? '📌' : '📍'}</span>
          </IconButton>
          <IconButton
            size="sm"
            variant="danger"
            onClick={(e) => {
              e.stopPropagation()
              onDelete(note.id)
            }}
            tooltip="Delete"
          >
            <TrashIcon size={14} />
          </IconButton>
        </div>
      </div>

      <p className="text-sm text-dark-600 dark:text-dark-300 line-clamp-3 mb-3 whitespace-pre-wrap">
        {note.content || 'No content'}
      </p>

      <p className="text-xs text-dark-400 dark:text-dark-500">
        {formattedDate}
      </p>
    </div>
  )
}