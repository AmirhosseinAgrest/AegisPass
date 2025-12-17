import { useTheme } from '../../hooks/useTheme'
import { useApp } from '../../hooks/useApp'
import { useVault } from '../../hooks/useVault'
import { IconButton } from '../common/IconButton'
import { SunIcon, MoonIcon, LockIcon, ShieldIcon } from '../icons/Icons'

export function Header() {
  const { resolvedTheme, toggleTheme } = useTheme()
  const { state, lockVault: lockApp } = useApp()
  const { lockVault } = useVault()

  const handleLock = () => {
    lockVault()
    lockApp()
  }

  return (
    <header className="flex items-center justify-between px-4 py-3 bg-white/80 dark:bg-dark-800/80 backdrop-blur-xl border-b border-dark-100 dark:border-dark-700">
      <div className="flex items-center gap-3">
        <div className="relative">
          <div className="absolute inset-0 bg-gradient-to-br from-primary-400 to-purple-500 blur-lg opacity-50" />
          <div className="relative w-9 h-9 bg-gradient-to-br from-primary-500 to-purple-600 rounded-xl flex items-center justify-center shadow-lg">
            <ShieldIcon size={20} className="text-white" />
          </div>
        </div>
        <div>
          <h1 className="text-lg font-bold bg-gradient-to-r from-primary-500 to-purple-500 bg-clip-text text-transparent">
            AegisPass
          </h1>
          <p className="text-[10px] text-dark-500 dark:text-dark-400 -mt-0.5">
            Secure Password Manager
          </p>
        </div>
      </div>
      <div className="flex items-center gap-1">
        <IconButton onClick={toggleTheme} tooltip={resolvedTheme === 'dark' ? 'Light mode' : 'Dark mode'}>
          {resolvedTheme === 'dark' ? <SunIcon size={18} /> : <MoonIcon size={18} />}
        </IconButton>
        {state.isSetup && !state.isLocked && (
          <IconButton onClick={handleLock} tooltip="Lock vault">
            <LockIcon size={18} />
          </IconButton>
        )}
      </div>
    </header>
  )
}