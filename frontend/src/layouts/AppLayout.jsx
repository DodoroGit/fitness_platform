import React, { useState } from 'react'
import { Outlet, NavLink, useNavigate } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth.js'
import BackfillModal from '../components/BackfillModal.jsx'

const navItems = [
  { to: '/',           label: '首頁',   icon: '🏠', end: true },
  { to: '/history',    label: '體重',   icon: '📈' },
  { to: '/leaderboard',label: '排名',   icon: '🏆' },
  { to: '/rules',      label: '規則',   icon: '📋' },
]

export default function AppLayout() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const [showBackfill, setShowBackfill] = useState(false)

  const handleLogout = () => {
    logout()
    navigate('/login')
  }

  const initials = user?.display_name?.[0] ?? '?'
  const isAdmin = user?.username === 'wangwr'

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      {/* Header */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-50 shadow-sm">
        <div className="max-w-lg mx-auto px-4 h-14 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="text-xl">💪</span>
            <span className="font-bold text-slate-800 tracking-tight">減重大挑戰</span>
          </div>
          <div className="flex items-center gap-2">
            {isAdmin && (
              <button
                onClick={() => setShowBackfill(true)}
                className="w-8 h-8 rounded-full bg-amber-400 text-white flex items-center justify-center text-sm font-bold hover:bg-amber-500 transition-colors"
                title="補登體重"
              >
                王
              </button>
            )}
            <div className="w-8 h-8 rounded-full bg-emerald-500 text-white flex items-center justify-center text-sm font-bold">
              {initials}
            </div>
            <button
              onClick={handleLogout}
              className="text-xs text-slate-500 hover:text-slate-800 font-medium px-2 py-1 rounded-lg hover:bg-slate-100 transition-colors"
            >
              登出
            </button>
          </div>
        </div>
      </header>

      {/* Content */}
      <main className="flex-1 max-w-lg mx-auto w-full px-4 py-5 pb-24">
        <Outlet />
      </main>

      {showBackfill && (
        <BackfillModal onClose={() => setShowBackfill(false)} />
      )}

      {/* Bottom nav */}
      <nav className="fixed bottom-0 left-0 right-0 bg-white border-t border-slate-200 z-50">
        <div className="max-w-lg mx-auto flex">
          {navItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={({ isActive }) =>
                `flex-1 flex flex-col items-center pt-2 pb-3 gap-0.5 text-xs font-medium transition-colors relative ${
                  isActive ? 'text-emerald-600' : 'text-slate-400 hover:text-slate-600'
                }`
              }
            >
              {({ isActive }) => (
                <>
                  {isActive && (
                    <span className="absolute top-0 left-1/2 -translate-x-1/2 w-8 h-0.5 bg-emerald-500 rounded-full" />
                  )}
                  <span className="text-xl leading-none">{item.icon}</span>
                  <span>{item.label}</span>
                </>
              )}
            </NavLink>
          ))}
        </div>
      </nav>
    </div>
  )
}
