import { useState, useMemo } from 'react'
import { SecureNote } from '../types'
import { useVault } from '../hooks/useVault'
import { useToast } from '../hooks/useToast'
import { Button } from '../components/common/Button'
import { Modal } from '../components/common/Modal'
import { SearchBar } from '../components/vault/SearchBar'
import { NoteCard } from '../components/notes/NoteCard'
import { NoteForm } from '../components/notes/NoteForm'
import { NotesEmptyState } from '../components/notes/NotesEmptyState'
import { PlusIcon, TrashIcon } from '../components/icons/Icons'

export function Notes() {
  const { notes, addNote, updateNote, deleteNote } = useVault()
  const { addToast } = useToast()

  const [searchQuery, setSearchQuery] = useState('')
  const [isFormOpen, setIsFormOpen] = useState(false)
  const [editingNote, setEditingNote] = useState<SecureNote | null>(null)
  const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null)

  const filteredNotes = useMemo(() => {
    let result = [...notes]

    if (searchQuery) {
      const query = searchQuery.toLowerCase()
      result = result.filter(
        note =>
          note.title.toLowerCase().includes(query) ||
          note.content.toLowerCase().includes(query)
      )
    }

    result.sort((a, b) => {
      if (a.pinned && !b.pinned) return -1
      if (!a.pinned && b.pinned) return 1
      return b.updatedAt - a.updatedAt
    })

    return result
  }, [notes, searchQuery])

  const handleAdd = () => {
    setEditingNote(null)
    setIsFormOpen(true)
  }

  const handleEdit = (note: SecureNote) => {
    setEditingNote(note)
    setIsFormOpen(true)
  }

  const handleSave = async (data: Omit<SecureNote, 'id' | 'createdAt' | 'updatedAt'>) => {
    if (editingNote) {
      const success = await updateNote(editingNote.id, data)
      if (success) {
        addToast({ type: 'success', message: 'Note updated!' })
      }
    } else {
      const success = await addNote(data)
      if (success) {
        addToast({ type: 'success', message: 'Note created!' })
      }
    }
    setIsFormOpen(false)
  }

  const handleDelete = async () => {
    if (!deleteConfirmId) return

    const success = await deleteNote(deleteConfirmId)
    if (success) {
      addToast({ type: 'success', message: 'Note deleted' })
    }
    setDeleteConfirmId(null)
  }

  const handleTogglePin = async (id: string) => {
    const note = notes.find(n => n.id === id)
    if (note) {
      await updateNote(id, { pinned: !note.pinned })
    }
  }

  return (
    <div className="flex flex-col h-full animate-fade-in">
      <div className="p-4 space-y-4 border-b border-dark-100 dark:border-dark-700 bg-white/50 dark:bg-dark-800/50 backdrop-blur-xl">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-bold text-dark-900 dark:text-dark-100">
            Secure Notes
          </h2>
          <Button size="sm" icon={<PlusIcon size={16} />} onClick={handleAdd}>
            Add
          </Button>
        </div>

        {notes.length > 0 && (
          <SearchBar
            value={searchQuery}
            onChange={setSearchQuery}
            placeholder="Search notes..."
          />
        )}
      </div>

      <div className="flex-1 overflow-y-auto p-4">
        {notes.length === 0 ? (
          <NotesEmptyState onAdd={handleAdd} />
        ) : filteredNotes.length === 0 ? (
          <div className="text-center py-12">
            <p className="text-dark-500 dark:text-dark-400">No notes match your search</p>
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-3">
            {filteredNotes.map(note => (
              <NoteCard
                key={note.id}
                note={note}
                onEdit={handleEdit}
                onDelete={(id) => setDeleteConfirmId(id)}
                onTogglePin={handleTogglePin}
              />
            ))}
          </div>
        )}
      </div>

      <NoteForm
        isOpen={isFormOpen}
        onClose={() => setIsFormOpen(false)}
        onSave={handleSave}
        note={editingNote}
      />

      <Modal
        isOpen={!!deleteConfirmId}
        onClose={() => setDeleteConfirmId(null)}
        title="Delete Note"
        size="sm"
      >
        <div className="space-y-4">
          <p className="text-sm text-dark-600 dark:text-dark-300">
            Are you sure you want to delete this note? This action cannot be undone.
          </p>
          <div className="flex gap-3">
            <Button
              variant="secondary"
              className="flex-1"
              onClick={() => setDeleteConfirmId(null)}
            >
              Cancel
            </Button>
            <Button
              variant="danger"
              className="flex-1"
              icon={<TrashIcon size={16} />}
              onClick={handleDelete}
            >
              Delete
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  )
}