import { useState } from 'react'
import { useApp } from '../../hooks/useApp'
import { useVault } from '../../hooks/useVault'
import { useToast } from '../../hooks/useToast'
import { Card } from '../common/Card'
import { Button } from '../common/Button'
import { Modal } from '../common/Modal'
import { Input } from '../common/Input'
import { AlertIcon, TrashIcon } from '../icons/Icons'

export function DangerZone() {
  const { resetAllData } = useApp()
  const { lockVault } = useVault()
  const { addToast } = useToast()

  const [showResetModal, setShowResetModal] = useState(false)
  const [confirmText, setConfirmText] = useState('')
  const [isResetting, setIsResetting] = useState(false)

  const handleReset = async () => {
    if (confirmText !== 'DELETE') return

    setIsResetting(true)
    try {
      lockVault()
      await resetAllData()
      addToast({
        type: 'success',
        message: 'All data has been deleted',
        duration: 3000
      })
    } catch {
      addToast({
        type: 'error',
        message: 'Failed to reset data',
        duration: 3000
      })
    } finally {
      setIsResetting(false)
      setShowResetModal(false)
      setConfirmText('')
    }
  }

  return (
    <>
      <Card className="border-red-200 dark:border-red-900">
        <div className="flex items-center gap-3 mb-4">
          <div className="w-8 h-8 rounded-lg bg-red-100 dark:bg-red-900/30 flex items-center justify-center">
            <AlertIcon size={16} className="text-red-500" />
          </div>
          <h3 className="text-sm font-semibold text-red-600 dark:text-red-400">
            Danger Zone
          </h3>
        </div>

        <p className="text-xs text-dark-600 dark:text-dark-400 mb-4">
          This action will permanently delete all your passwords and settings. 
          This cannot be undone.
        </p>

        <Button
          variant="danger"
          className="w-full"
          icon={<TrashIcon size={16} />}
          onClick={() => setShowResetModal(true)}
        >
          Delete All Data
        </Button>
      </Card>

      <Modal
        isOpen={showResetModal}
        onClose={() => {
          setShowResetModal(false)
          setConfirmText('')
        }}
        title="Delete All Data"
        size="sm"
      >
        <div className="space-y-4">
          <div className="p-4 bg-red-50 dark:bg-red-900/20 rounded-xl">
            <div className="flex items-start gap-3">
              <AlertIcon size={20} className="text-red-500 shrink-0 mt-0.5" />
              <div>
                <p className="text-sm font-medium text-red-700 dark:text-red-300">
                  Warning: This action is irreversible
                </p>
                <p className="text-xs text-red-600 dark:text-red-400 mt-1">
                  All passwords, settings, and encrypted data will be permanently deleted. 
                  Make sure you have exported a backup if needed.
                </p>
              </div>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-dark-700 dark:text-dark-200 mb-2">
              Type <span className="font-mono font-bold text-red-500">DELETE</span> to confirm
            </label>
            <Input
              type="text"
              placeholder="DELETE"
              value={confirmText}
              onChange={(e) => setConfirmText(e.target.value.toUpperCase())}
            />
          </div>

          <div className="flex gap-3">
            <Button
              variant="secondary"
              className="flex-1"
              onClick={() => {
                setShowResetModal(false)
                setConfirmText('')
              }}
            >
              Cancel
            </Button>
            <Button
              variant="danger"
              className="flex-1"
              onClick={handleReset}
              loading={isResetting}
              disabled={confirmText !== 'DELETE'}
              icon={<TrashIcon size={16} />}
            >
              Delete Everything
            </Button>
          </div>
        </div>
      </Modal>
    </>
  )
}