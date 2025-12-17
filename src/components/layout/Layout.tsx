import React from 'react'
import { Header } from './Header'
import { Navigation } from './Navigation'
import { ToastContainer } from '../common/Toast'

interface LayoutProps {
  children: React.ReactNode
}

export function Layout({ children }: LayoutProps) {
  return (
    <div className="flex flex-col h-full bg-gradient-to-br from-dark-50 to-dark-100 dark:from-dark-900 dark:to-dark-950">
      <Header />
      <main className="flex-1 overflow-y-auto scrollbar-hide">
        {children}
      </main>
      <Navigation />
      <ToastContainer />
    </div>
  )
}