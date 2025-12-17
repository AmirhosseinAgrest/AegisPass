import React from 'react'
import { Card } from '../common/Card'
import { ShieldIcon, GlobeIcon, KeyIcon, LockIcon } from '../icons/Icons'
import { getStorageUsage } from '../../utils/storage'
import { formatFileSize as formatSize } from '../../utils/backup'

export function AboutSection() {
  const [storage, setStorage] = React.useState({ used: 0, total: 0 })

  React.useEffect(() => {
    getStorageUsage().then(setStorage)
  }, [])

  const usagePercent = storage.total > 0 ? (storage.used / storage.total) * 100 : 0

  const features = [
    { icon: <LockIcon size={14} />, text: 'AES-256-GCM Encryption' },
    { icon: <KeyIcon size={14} />, text: 'PBKDF2 Key Derivation' },
    { icon: <ShieldIcon size={14} />, text: 'Zero-Knowledge Architecture' },
    { icon: <GlobeIcon size={14} />, text: 'Local-First Storage' },
  ]

  return (
    <Card>
      <div className="flex items-center gap-3 mb-4">
        <div className="w-12 h-12 bg-gradient-to-br from-primary-500 to-purple-600 rounded-2xl flex items-center justify-center shadow-lg shadow-primary-500/30">
          <ShieldIcon size={24} className="text-white" />
        </div>
        <div>
          <h3 className="text-lg font-bold bg-gradient-to-r from-primary-500 to-purple-500 bg-clip-text text-transparent">
            AegisPass
          </h3>
          <p className="text-xs text-dark-500 dark:text-dark-400">
            Version 1.0.0
          </p>
        </div>
      </div>

      <div className="space-y-4">
        <div>
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-medium text-dark-600 dark:text-dark-400">
              Storage Used
            </span>
            <span className="text-xs text-dark-500">
              {formatSize(storage.used)} / {formatSize(storage.total)}
            </span>
          </div>
          <div className="h-2 bg-dark-200 dark:bg-dark-600 rounded-full overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-primary-500 to-purple-500 rounded-full transition-all duration-300"
              style={{ width: `${Math.min(usagePercent, 100)}%` }}
            />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-2">
          {features.map((feature, index) => (
            <div
              key={index}
              className="flex items-center gap-2 p-2 bg-dark-50 dark:bg-dark-700 rounded-lg"
            >
              <span className="text-primary-500">{feature.icon}</span>
              <span className="text-[10px] text-dark-600 dark:text-dark-300">
                {feature.text}
              </span>
            </div>
          ))}
        </div>

        <div className="pt-4 border-t border-dark-100 dark:border-dark-700">
          <p className="text-xs text-dark-500 dark:text-dark-400 text-center">
            Made with ❤️ for security-conscious users
          </p>
          <p className="text-[10px] text-dark-400 dark:text-dark-500 text-center mt-1">
            Your passwords never leave your device
          </p>
        </div>
      </div>
    </Card>
  )
}