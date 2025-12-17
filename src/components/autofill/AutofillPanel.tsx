import { useEffect, useState } from 'react'
import { AutofillCredential, TabInfo } from '../../types'
import { useVault } from '../../hooks/useVault'
import { useToast } from '../../hooks/useToast'
import { Card } from '../common/Card'
import { Button } from '../common/Button'
import { CredentialItem } from './CredentialItem'
import { GlobeIcon, KeyIcon, AlertIcon } from '../icons/Icons'
import { findMatchingCredentials } from '../../utils/messaging'
interface AutofillPanelProps {
  tabInfo: TabInfo
  onBack: () => void
}

export function AutofillPanel({ tabInfo, onBack }: AutofillPanelProps) {
  const { entries } = useVault()
  const { addToast } = useToast()
  const [credentials, setCredentials] = useState<AutofillCredential[]>([])
  const [selectedCredential, setSelectedCredential] = useState<AutofillCredential | null>(null)
  const [isAutofilling, setIsAutofilling] = useState(false)
  const [hasLoginForm, setHasLoginForm] = useState<boolean | null>(null)

  useEffect(() => {
    if (tabInfo.url) {
      const matches = findMatchingCredentials(tabInfo.url, entries)
      setCredentials(matches)

      if (matches.length > 0) {
        setSelectedCredential(matches[0])
      }
    }
  }, [tabInfo.url, entries])

  useEffect(() => {
    checkForLoginForms()
  }, [])

  const checkForLoginForms = async () => {
    try {
      const tabs = await chrome.tabs.query({ active: true, currentWindow: true })
      if (tabs[0]?.id) {
        const response = await chrome.tabs.sendMessage(tabs[0].id, { type: 'DETECT_LOGIN_FORMS' })
        setHasLoginForm(response?.hasLoginForm ?? false)
      }
    } catch {
      setHasLoginForm(false)
    }
  }

  const handleAutofill = async () => {
    if (!selectedCredential) return

    setIsAutofilling(true)

    try {
      const tabs = await chrome.tabs.query({ active: true, currentWindow: true })
      if (tabs[0]?.id) {
        const response = await chrome.tabs.sendMessage(tabs[0].id, {
          type: 'PERFORM_AUTOFILL',
          payload: selectedCredential
        })

        if (response?.success) {
          addToast({
            type: 'success',
            message: 'Credentials filled successfully!',
            duration: 2000
          })
          window.close()
        } else {
          addToast({
            type: 'error',
            message: 'Could not fill credentials',
            duration: 3000
          })
        }
      }
    } catch {
      addToast({
        type: 'error',
        message: 'Failed to connect to page',
        duration: 3000
      })
    } finally {
      setIsAutofilling(false)
    }
  }

  return (
    <div className="p-4 space-y-4 animate-fade-in">
      <Card padding="sm">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary-500 to-purple-600 flex items-center justify-center">
            <GlobeIcon size={20} className="text-white" />
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium text-dark-900 dark:text-dark-100 truncate">
              {tabInfo.domain || 'Unknown site'}
            </p>
            <p className="text-xs text-dark-500 dark:text-dark-400 truncate">
              {tabInfo.url || 'No URL available'}
            </p>
          </div>
        </div>
      </Card>

      {hasLoginForm === false && (
        <div className="flex items-center gap-2 p-3 bg-amber-50 dark:bg-amber-900/20 rounded-xl">
          <AlertIcon size={16} className="text-amber-500 shrink-0" />
          <p className="text-xs text-amber-700 dark:text-amber-300">
            No login form detected on this page
          </p>
        </div>
      )}

      {credentials.length === 0 ? (
        <Card>
          <div className="text-center py-8">
            <div className="w-16 h-16 bg-dark-100 dark:bg-dark-700 rounded-2xl flex items-center justify-center mx-auto mb-4">
              <KeyIcon size={28} className="text-dark-400" />
            </div>
            <h3 className="text-sm font-semibold text-dark-900 dark:text-dark-100 mb-1">
              No saved credentials
            </h3>
            <p className="text-xs text-dark-500 dark:text-dark-400">
              No passwords saved for this website yet
            </p>
          </div>
        </Card>
      ) : (
        <>
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-semibold text-dark-900 dark:text-dark-100">
                Matching Credentials
              </h3>
              <span className="text-xs text-dark-500 dark:text-dark-400">
                {credentials.length} found
              </span>
            </div>

            <div className="space-y-2 max-h-48 overflow-y-auto scrollbar-hide">
              {credentials.map((cred) => (
                <CredentialItem
                  key={cred.id}
                  credential={cred}
                  onSelect={setSelectedCredential}
                  isSelected={selectedCredential?.id === cred.id}
                />
              ))}
            </div>
          </div>

          <Button
            className="w-full"
            onClick={handleAutofill}
            loading={isAutofilling}
            disabled={!selectedCredential || hasLoginForm === false}
            icon={<KeyIcon size={18} />}
          >
            Fill Credentials
          </Button>
        </>
      )}

      <Button variant="ghost" className="w-full" onClick={onBack}>
        Back to Vault
      </Button>
    </div>
  )
}