
import { ThemeProvider } from './context/ThemeContext'
import { ToastProvider } from './context/ToastContext'
import { AppProvider } from './context/AppContext'
import { VaultProvider } from './context/VaultContext'
import { Layout } from './components/layout/Layout'
import { Generator } from './pages/Generator'
import { Vault } from './pages/Vault'
import { Settings } from './pages/Settings'
import { Lock } from './pages/Lock'
import { Setup } from './pages/Setup'
import { useApp } from './hooks/useApp'

function AppContent() {
  const { state } = useApp()

  if (!state.isSetup) {
    return <Setup />
  }

  if (state.isLocked) {
    return <Lock />
  }

  const renderPage = () => {
    switch (state.currentPage) {
      case 'generator':
        return <Generator />
      case 'vault':
        return <Vault />
      case 'settings':
        return <Settings />
      default:
        return <Generator />
    }
  }

  return <Layout>{renderPage()}</Layout>
}

function App() {
  return (
    <ThemeProvider>
      <ToastProvider>
        <AppProvider>
          <VaultProvider>
            <AppContent />
          </VaultProvider>
        </AppProvider>
      </ToastProvider>
    </ThemeProvider>
  )
}

export default App