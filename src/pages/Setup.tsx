import { useState } from 'react'
import { Card } from '../components/common/Card'
import { Input } from '../components/common/Input'
import { Button } from '../components/common/Button'
import { ShieldIcon, KeyIcon, AlertIcon, CheckIcon } from '../components/icons/Icons'
import { useApp } from '../hooks/useApp'
import { useVault } from '../hooks/useVault'
import { useToast } from '../hooks/useToast'
import { analyzePassword } from '../utils/strength'
import { cn } from '../utils/cn'

export function Setup() {
  const { setupMasterPassword } = useApp()
  const { initializeVault } = useVault()
  const { addToast } = useToast()

  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [step, setStep] = useState<'info' | 'create'>('info')

  const strength = password ? analyzePassword(password) : null

  const requirements = [
    { met: password.length >= 12, text: 'At least 12 characters' },
    { met: /[a-z]/.test(password), text: 'One lowercase letter' },
    { met: /[A-Z]/.test(password), text: 'One uppercase letter' },
    { met: /[0-9]/.test(password), text: 'One number' },
    { met: /[^a-zA-Z0-9]/.test(password), text: 'One special character' },
  ]

  const allRequirementsMet = requirements.every(r => r.met)
  const passwordsMatch = password === confirmPassword && confirmPassword.length > 0

  const handleSetup = async () => {
    if (!allRequirementsMet || !passwordsMatch) return

    setIsLoading(true)
    try {
      const vaultSuccess = await initializeVault(password)
      if (!vaultSuccess) {
        throw new Error('Failed to initialize vault')
      }

      const success = await setupMasterPassword(password)
      if (success) {
        addToast({
          type: 'success',
          message: 'AegisPass is ready! Your vault has been created.',
          duration: 3000
        })
      } else {
        throw new Error('Setup failed')
      }
    } catch {
      addToast({
        type: 'error',
        message: 'Failed to set up AegisPass. Please try again.',
        duration: 4000
      })
    } finally {
      setIsLoading(false)
    }
  }

  if (step === 'info') {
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
              Welcome to AegisPass
            </h1>
            <p className="text-sm text-dark-500 dark:text-dark-400">
              Your secure password fortress
            </p>
          </div>

          <Card className="mb-6">
            <div className="space-y-4">
              <div className="flex items-start gap-3">
                <div className="w-8 h-8 bg-primary-100 dark:bg-primary-900/30 rounded-lg flex items-center justify-center shrink-0">
                  <KeyIcon size={16} className="text-primary-500" />
                </div>
                <div>
                  <h3 className="font-medium text-dark-900 dark:text-dark-100 text-sm">
                    Master Password
                  </h3>
                  <p className="text-xs text-dark-500 dark:text-dark-400">
                    One password to protect all your credentials
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <div className="w-8 h-8 bg-green-100 dark:bg-green-900/30 rounded-lg flex items-center justify-center shrink-0">
                  <ShieldIcon size={16} className="text-green-500" />
                </div>
                <div>
                  <h3 className="font-medium text-dark-900 dark:text-dark-100 text-sm">
                    AES-256 Encryption
                  </h3>
                  <p className="text-xs text-dark-500 dark:text-dark-400">
                    Military-grade encryption for your data
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <div className="w-8 h-8 bg-amber-100 dark:bg-amber-900/30 rounded-lg flex items-center justify-center shrink-0">
                  <AlertIcon size={16} className="text-amber-500" />
                </div>
                <div>
                  <h3 className="font-medium text-dark-900 dark:text-dark-100 text-sm">
                    Zero Knowledge
                  </h3>
                  <p className="text-xs text-dark-500 dark:text-dark-400">
                    Your password is never stored anywhere
                  </p>
                </div>
              </div>
            </div>
          </Card>

          <Button className="w-full" onClick={() => setStep('create')}>
            Create Master Password
          </Button>

          <p className="text-center text-xs text-dark-400 dark:text-dark-500 mt-4">
            Make sure to remember your master password. It cannot be recovered if forgotten.
          </p>
        </div>
      </div>
    )
  }

  return (
    <div className="flex flex-col min-h-full p-6 animate-fade-in">
      <div className="w-full max-w-sm mx-auto">
        <div className="text-center mb-6">
          <h1 className="text-xl font-bold text-dark-900 dark:text-dark-100 mb-1">
            Create Master Password
          </h1>
          <p className="text-sm text-dark-500 dark:text-dark-400">
            This will be your only key to unlock your vault
          </p>
        </div>

        <Card className="mb-4">
          <div className="space-y-4">
            <Input
              type="password"
              label="Master Password"
              placeholder="Create a strong password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />

            {password && (
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-medium text-dark-600 dark:text-dark-400">
                    Password Strength
                  </span>
                  <span className={cn(
                    'text-xs font-semibold',
                    strength?.level === 'very-strong' ? 'text-emerald-500' :
                    strength?.level === 'strong' ? 'text-green-500' :
                    strength?.level === 'fair' ? 'text-yellow-500' :
                    strength?.level === 'weak' ? 'text-orange-500' : 'text-red-500'
                  )}>
                    {strength?.level.replace('-', ' ').toUpperCase()}
                  </span>
                </div>
                <div className="h-1.5 bg-dark-200 dark:bg-dark-600 rounded-full overflow-hidden">
                  <div
                    className={cn(
                      'h-full transition-all duration-300 rounded-full',
                      strength?.level === 'very-strong' ? 'bg-emerald-500' :
                      strength?.level === 'strong' ? 'bg-green-500' :
                      strength?.level === 'fair' ? 'bg-yellow-500' :
                      strength?.level === 'weak' ? 'bg-orange-500' : 'bg-red-500'
                    )}
                    style={{ width: `${strength?.score || 0}%` }}
                  />
                </div>
              </div>
            )}

            <div className="space-y-1.5">
              {requirements.map((req, index) => (
                <div key={index} className="flex items-center gap-2">
                  <div className={cn(
                    'w-4 h-4 rounded-full flex items-center justify-center',
                    req.met ? 'bg-green-500' : 'bg-dark-200 dark:bg-dark-600'
                  )}>
                    {req.met && <CheckIcon size={10} className="text-white" />}
                  </div>
                  <span className={cn(
                    'text-xs',
                    req.met ? 'text-green-600 dark:text-green-400' : 'text-dark-500 dark:text-dark-400'
                  )}>
                    {req.text}
                  </span>
                </div>
              ))}
            </div>

            <Input
              type="password"
              label="Confirm Password"
              placeholder="Re-enter your password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              error={confirmPassword && !passwordsMatch ? 'Passwords do not match' : undefined}
            />
          </div>
        </Card>

        <div className="space-y-3">
          <Button
            className="w-full"
            onClick={handleSetup}
            loading={isLoading}
            disabled={!allRequirementsMet || !passwordsMatch}
          >
            Create Vault
          </Button>

          <Button
            variant="ghost"
            className="w-full"
            onClick={() => setStep('info')}
          >
            Back
          </Button>
        </div>

        <div className="mt-6 p-3 bg-amber-50 dark:bg-amber-900/20 rounded-xl">
          <div className="flex items-start gap-2">
            <AlertIcon size={16} className="text-amber-500 shrink-0 mt-0.5" />
            <p className="text-xs text-amber-700 dark:text-amber-300">
              <strong>Important:</strong> Your master password cannot be recovered if forgotten. 
              All your data will be permanently inaccessible.
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}