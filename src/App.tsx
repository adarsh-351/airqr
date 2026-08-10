import { useState, useEffect } from 'react'
import { Routes, Route, Link, useLocation } from 'react-router-dom'
import { useStore } from '@/core/store'
import { HomePage } from './app/home'
import { SendPage } from './app/send'
import { ReceivePage } from './app/receive'
import { ScanPage } from './app/scan'
import { TransferPage } from './app/transfer'
import { HistoryPage } from './app/history'
import { SettingsPage } from './app/settings'
import { GuidePage } from './app/guide'
import { QuickDataPage } from './app/quick-data'
import { ToastContainer } from '@/components/Toast'
import { SplashScreen } from '@/components/SplashScreen'

function ThemeProvider({ children }: { children: React.ReactNode }) {
  const theme = useStore((s) => s.theme)

  useEffect(() => {
    const root = window.document.documentElement
    root.classList.remove('light', 'dark')
    if (theme === 'system') {
      const systemDark = window.matchMedia('(prefers-color-scheme: dark)').matches
      root.classList.add(systemDark ? 'dark' : 'light')
    } else {
      root.classList.add(theme)
    }
  }, [theme])

  return <>{children}</>
}

function NavBar() {
  const location = useLocation()
  const isActive = (path: string) => location.pathname === path

  return (
    <nav className="fixed bottom-0 left-0 right-0 bg-white/10 dark:bg-gray-900/80 backdrop-blur-xl border-t border-white/10 dark:border-gray-800 px-4 py-2 z-50">
      <div className="max-w-md mx-auto flex items-center justify-around">
        <NavLink to="/" label="Home" active={isActive('/')} />
        <NavLink to="/send" label="Send" active={isActive('/send')} />
        <NavLink to="/receive" label="Receive" active={isActive('/receive')} />
        <NavLink to="/scan" label="Scan" active={isActive('/scan')} />
        <NavLink to="/history" label="History" active={isActive('/history')} />
      </div>
    </nav>
  )
}

function NavLink({ to, label, active }: { to: string; label: string; active: boolean }) {
  return (
    <Link
      to={to}
      className={`flex flex-col items-center gap-1 text-xs transition-colors ${
        active ? 'text-primary-400' : 'text-gray-400 dark:text-gray-500'
      }`}
    >
      <span className="text-lg">{active ? '●' : '○'}</span>
      {label}
    </Link>
  )
}

export default function App() {
  const [showSplash, setShowSplash] = useState(true)

  return (
    <ThemeProvider>
      {showSplash && <SplashScreen onComplete={() => setShowSplash(false)} />}
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900">
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/send" element={<SendPage />} />
          <Route path="/receive" element={<ReceivePage />} />
          <Route path="/scan" element={<ScanPage />} />
          <Route path="/transfer" element={<TransferPage />} />
          <Route path="/history" element={<HistoryPage />} />
          <Route path="/settings" element={<SettingsPage />} />
          <Route path="/guide" element={<GuidePage />} />
          <Route path="/quick-data" element={<QuickDataPage />} />
        </Routes>
        <NavBar />
        <ToastContainer />
      </div>
    </ThemeProvider>
  )
}
