import React, { useState, useEffect } from 'react'
import { PasswordEntry, Category, CATEGORIES } from '../../types'
import { Modal } from '../common/Modal'
import { Input } from '../common/Input'
import { Button } from '../common/Button'
import { cn } from '../../utils/cn'
import { generatePassword, getDefaultGeneratorSettings } from '../../utils/generator'
import { RefreshIcon, KeyIcon } from '../icons/Icons'

interface PasswordFormProps {
  isOpen: boolean
  onClose: () => void
  onSave: (entry: Omit<PasswordEntry, 'id' | 'createdAt' | 'updatedAt'>) => void
  entry?: PasswordEntry | null
}

export function PasswordForm({ isOpen, onClose, onSave, entry }: PasswordFormProps) {
  const [title, setTitle] = useState('')
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [url, setUrl] = useState('')
  const [category, setCategory] = useState<Exclude<Category, 'all'>>('other')
  const [notes, setNotes] = useState('')
  const [favorite, setFavorite] = useState(false)
  const [errors, setErrors] = useState<Record<string, string>>({})

  useEffect(() => {
    if (entry) {
      setTitle(entry.title)
      setUsername(entry.username)
      setPassword(entry.password)
      setUrl(entry.url)
      setCategory(entry.category)
      setNotes(entry.notes)
      setFavorite(entry.favorite)
    } else {
      setTitle('')
      setUsername('')
      setPassword('')
      setUrl('')
      setCategory('other')
      setNotes('')
      setFavorite(false)
    }
    setErrors({})
  }, [entry, isOpen])

  const handleGeneratePassword = () => {
    const settings = getDefaultGeneratorSettings()
    const newPassword = generatePassword(settings)
    setPassword(newPassword)
  }

  const validate = (): boolean => {
    const newErrors: Record<string, string> = {}

    if (!title.trim()) {
      newErrors.title = 'Title is required'
    }

    if (!password.trim()) {
      newErrors.password = 'Password is required'
    }

    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()

    if (!validate()) return

    onSave({
      title: title.trim(),
      username: username.trim(),
      password,
      url: url.trim(),
      category,
      notes: notes.trim(),
      favorite
    })

    onClose()
  }

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={entry ? 'Edit Password' : 'Add Password'}
      size="lg"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <Input
          label="Title"
          placeholder="e.g., Google Account"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          error={errors.title}
        />

        <Input
          label="Username / Email"
          placeholder="e.g., john@example.com"
          value={username}
          onChange={(e) => setUsername(e.target.value)}
        />

        <div className="space-y-1.5">
          <label className="block text-sm font-medium text-dark-700 dark:text-dark-200">
            Password
          </label>
          <div className="flex gap-2">
            <Input
              type="password"
              placeholder="Enter or generate password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              error={errors.password}
              className="flex-1"
            />
            <Button
              type="button"
              variant="secondary"
              onClick={handleGeneratePassword}
              icon={<RefreshIcon size={16} />}
            >
              Generate
            </Button>
          </div>
        </div>

        <Input
          label="Website URL"
          placeholder="https://example.com"
          value={url}
          onChange={(e) => setUrl(e.target.value)}
        />

        <div className="space-y-1.5">
          <label className="block text-sm font-medium text-dark-700 dark:text-dark-200">
            Category
          </label>
          <div className="grid grid-cols-3 gap-2">
            {CATEGORIES.map((cat) => (
              <button
                key={cat.id}
                type="button"
                onClick={() => setCategory(cat.id)}
                className={cn(
                  'flex items-center gap-2 px-3 py-2 rounded-xl text-sm font-medium transition-all duration-200',
                  category === cat.id
                    ? 'bg-primary-500 text-white shadow-lg'
                    : 'bg-dark-100 dark:bg-dark-700 text-dark-600 dark:text-dark-300 hover:bg-dark-200 dark:hover:bg-dark-600'
                )}
              >
                <span className={cn('w-2 h-2 rounded-full', category === cat.id ? 'bg-white' : cat.color)} />
                {cat.label}
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-1.5">
          <label className="block text-sm font-medium text-dark-700 dark:text-dark-200">
            Notes
          </label>
          <textarea
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Additional notes..."
            rows={3}
            className={cn(
              'w-full px-4 py-2.5 rounded-xl border bg-white dark:bg-dark-800',
              'text-dark-900 dark:text-dark-100 placeholder-dark-400 dark:placeholder-dark-500',
              'border-dark-200 dark:border-dark-600 hover:border-dark-300 dark:hover:border-dark-500',
              'focus:outline-none focus:ring-2 focus:ring-primary-500/50 focus:border-primary-500',
              'transition-all duration-200 resize-none'
            )}
          />
        </div>

        <label className="flex items-center gap-3 cursor-pointer">
          <input
            type="checkbox"
            checked={favorite}
            onChange={(e) => setFavorite(e.target.checked)}
            className="w-5 h-5 rounded-md border-dark-300 dark:border-dark-600 text-primary-500 focus:ring-primary-500"
          />
          <span className="text-sm font-medium text-dark-700 dark:text-dark-200">
            Mark as favorite
          </span>
        </label>

        <div className="flex gap-3 pt-4">
          <Button type="button" variant="secondary" onClick={onClose} className="flex-1">
            Cancel
          </Button>
          <Button type="submit" className="flex-1" icon={<KeyIcon size={16} />}>
            {entry ? 'Update' : 'Save'}
          </Button>
        </div>
      </form>
    </Modal>
  )
}