
import { ThemeSelector } from '../components/settings/ThemeSelector'
import { LanguageSelector } from '../components/settings/LanguageSelector'
import { SecuritySettings } from '../components/settings/SecuritySettings'
import { BackupRestore } from '../components/settings/BackupRestore'
import { VaultStats } from '../components/settings/VaultStats'
import { DangerZone } from '../components/settings/DangerZone'
import { AboutSection } from '../components/settings/AboutSection'

export function Settings() {
  return (
    <div className="p-4 space-y-4 animate-fade-in overflow-y-auto pb-20">
      <VaultStats />
      <ThemeSelector />
      <LanguageSelector />
      <SecuritySettings />
      <BackupRestore />
      <DangerZone />
      <AboutSection />
    </div>
  )
}