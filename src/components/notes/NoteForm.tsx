import React, { useState, useEffect } from 'react'
import { SecureNote, NoteColor, NOTE_COLORS } from '../../types'
import { Modal } from '../common/Modal'
import { Input } from '../common/Input'
import { Button } from '../common/Button'
import { cn } from '../../utils/cn'
import { CheckIcon } from '../icons/Icons'

interface NoteFormProps {
  isOpen: boolean
  onClose: () => void
  onSave: (note: Omit<SecureNote, 'id' | 'createdAt' | 'updatedAt'>) => void
  note?: SecureNote | null
}

export function NoteForm({ isOpen, onClose, onSave, note }: NoteFormProps) {
  const [title, setTitle] = useState('')
  const [content, setContent] = useState('')
  const [color, setColor] = useState<NoteColor>('default')
  const [pinned, setPinned] = useState(false)

  useEffect(() => {
    if (note) {
      setTitle(note.title)
      setContent(note.content)
      setColor(note.color)
      setPinned(note.pinned)
    } else {
      setTitle('')
      setContent('')
      setColor('default')
      setPinned(false)
    }
  }, [note, isOpen])

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    onSave({ title, content, color, pinned })
    onClose()
  }

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={note ? 'Edit Note' : 'New Note'}
      size="lg"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <Input
          label="Title"
          placeholder="Note title..."
          value={title}
          onChange={(e) => setTitle(e.target.value)}
        />

        <div className="space-y-1.5">
          <label className="block text-sm font-medium text-dark-700 dark:text-dark-200">
            Content
          </label>
          <textarea
            value={content}
            onChange={(e) => setContent(e.target.value)}
            placeholder="Write your secure note..."
            rows={6}
            className={cn(
              'w-full px-4 py-2.5 rounded-xl border bg-white dark:bg-dark-800',
              'text-dark-900 dark:text-dark-100 placeholder-dark-400 dark:placeholder-dark-500',
              'border-dark-200 dark:border-dark-600 hover:border-dark-300 dark:hover:border-dark-500',
              'focus:outline-none focus:ring-2 focus:ring-primary-500/50 focus:border-primary-500',
              'transition-all duration-200 resize-none'
            )}
          />
        </div>

        <div className="space-y-1.5">
          <label className="block text-sm font-medium text-dark-700 dark:text-dark-200">
            Color
          </label>
          <div className="flex gap-2 flex-wrap">
            {NOTE_COLORS.map((c) => (
              <button
                key={c.id}
                type="button"
                onClick={() => setColor(c.id)}
                className={cn(
                  'w-8 h-8 rounded-lg border-2 transition-all duration-200 flex items-center justify-center',
                  c.bg,
                  color === c.id ? 'border-primary-500 ring-2 ring-primary-500/30' : c.border
                )}
              >
                {color === c.id && <CheckIcon size={14} className="text-primary-500" />}
              </button>
            ))}
          </div>
        </div>

        <label className="flex items-center gap-3 cursor-pointer">
          <input
            type="checkbox"
            checked={pinned}
            onChange={(e) => setPinned(e.target.checked)}
            className="w-5 h-5 rounded-md border-dark-300 dark:border-dark-600 text-primary-500 focus:ring-primary-500"
          />
          <span className="text-sm font-medium text-dark-700 dark:text-dark-200">
            Pin this note
          </span>
        </label>

        <div className="flex gap-3 pt-4">
          <Button type="button" variant="secondary" onClick={onClose} className="flex-1">
            Cancel
          </Button>
          <Button type="submit" className="flex-1">
            {note ? 'Update' : 'Save'}
          </Button>
        </div>
      </form>
    </Modal>
  )
}