import React, { useState } from 'react'
import { Card } from '../components/common/Card'
import { Input } from '../components/common/Input'
import { Button } from '../components/common/Button'
import { ShieldIcon, UnlockIcon, AlertIcon } from '../components/icons/Icons'
import { useApp } from '../hooks/useApp'
import { useVault } from '../hooks/useVault'
import { useToast } from '../hooks/useToast'

export function Lock() {
  const { unlockWithPassword } = useApp()
  const { unlockVault } = useVault()
  const { addToast } = useToast()

  const [password, setPassword] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [attempts, setAttempts] = useState(0)
  const [error, setError] = useState('')

  const handleUnlock = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!password.trim()) {
      setError('Please enter your master password')
      return
    }

    setIsLoading(true)
    setError('')

    try {
      const vaultSuccess = await unlockVault(password)
      if (!vaultSuccess) {
        throw new Error('Invalid password')
      }

      const appSuccess = await unlockWithPassword(password)
      if (appSuccess) {
        addToast({
          type: 'success',
          message: 'Vault unlocked successfully!',
          duration: 2000
        })
        setPassword('')
        setAttempts(0)
      } else {
        throw new Error('Invalid password')
      }
    } catch {
      const newAttempts = attempts + 1
      setAttempts(newAttempts)
      setError('Incorrect password. Please try again.')
      setPassword('')

      if (newAttempts >= 3) {
        addToast({
          type: 'warning',
          message: `${5 - newAttempts} attempts remaining before lockout`,
          duration: 4000
        })
      }

      if (newAttempts >= 5) {
        addToast({
          type: 'error',
          message: 'Too many failed attempts. Please wait.',
          duration: 5000
        })
      }
    } finally {
      setIsLoading(false)
    }
  }

  const isLockedOut = attempts >= 5

  return (
    <div className="flex flex-col items-center justify-center min-h-full p-6 animate-fade-in">
      <div className="w-full max-w-sm">
        <div className="text-center mb-8">
          <div className="relative inline-block mb-4">
            <div className="absolute inset-0 bg-gradient-to-br from-primary-400 to-purple-500 blur-2xl opacity-40" />
            <div className="relative w-20 h-20 bg-gradient-to-br from-primary-500 to-purple-600 rounded-3xl flex items-center justify-center shadow-2xl shadow-primary-500/30">
              <ShieldIcon size={40} className="text-white" />
            </div>
          </div>
          <h1 className="text-2xl font-bold text-dark-900 dark:text-dark-100 mb-2">
            Welcome Back
          </h1>
          <p className="text-sm text-dark-500 dark:text-dark-400">
            Enter your master password to unlock
          </p>
        </div>

        <Card className="mb-4">
          <form onSubmit={handleUnlock} className="space-y-4">
            <Input
              type="password"
              label="Master Password"
              placeholder="Enter your master password"
              value={password}
              onChange={(e) => {
                setPassword(e.target.value)
                setError('')
              }}
              error={error}
              disabled={isLockedOut}
            />

            <Button
              type="submit"
              className="w-full"
              icon={<UnlockIcon size={18} />}
              loading={isLoading}
              disabled={isLockedOut || !password.trim()}
            >
              Unlock Vault
            </Button>
          </form>
        </Card>

        {isLockedOut && (
          <div className="p-3 bg-red-50 dark:bg-red-900/20 rounded-xl mb-4">
            <div className="flex items-start gap-2">
              <AlertIcon size={16} className="text-red-500 shrink-0 mt-0.5" />
              <p className="text-xs text-red-700 dark:text-red-300">
                Too many failed attempts. Please wait 30 seconds before trying again.
              </p>
            </div>
          </div>
        )}

        <p className="text-center text-xs text-dark-400 dark:text-dark-500">
          Your password is never stored and cannot be recovered
        </p>
      </div>
    </div>
  )
}