import React, { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth.js'

const USERS = [
  {
    username: 'wangwr',
    password: '123456',
    displayName: '王偉任',
    emoji: '🏋️',
    color: 'from-blue-500 to-blue-600',
    hoverColor: 'hover:from-blue-600 hover:to-blue-700',
    bg: 'bg-blue-50',
  },
  {
    username: 'huangxq',
    password: '123456',
    displayName: '黃筱喬',
    emoji: '🧘',
    color: 'from-pink-500 to-rose-500',
    hoverColor: 'hover:from-pink-600 hover:to-rose-600',
    bg: 'bg-pink-50',
  },
  {
    username: 'yanzx',
    password: '123456',
    displayName: '顏芷嫻',
    emoji: '🏃',
    color: 'from-purple-500 to-violet-600',
    hoverColor: 'hover:from-purple-600 hover:to-violet-700',
    bg: 'bg-purple-50',
  },
]

export default function LoginPage() {
  const navigate = useNavigate()
  const { login, isAuthenticated } = useAuth()
  const [loadingUser, setLoadingUser] = useState(null)
  const [error, setError] = useState(null)

  useEffect(() => {
    if (isAuthenticated) {
      navigate('/', { replace: true })
    }
  }, [isAuthenticated, navigate])

  const handleLogin = async (userInfo) => {
    setLoadingUser(userInfo.username)
    setError(null)
    const result = await login(userInfo.username, userInfo.password)
    if (result.success) {
      navigate('/', { replace: true })
    } else {
      setError(result.error)
      setLoadingUser(null)
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-400 via-emerald-500 to-teal-600 flex flex-col items-center justify-center p-6">
      {/* Header */}
      <div className="text-center mb-10">
        <div className="text-7xl mb-4 animate-bounce">💪</div>
        <h1 className="text-4xl font-extrabold text-white drop-shadow-lg tracking-tight">
          減重大挑戰
        </h1>
        <p className="text-green-100 text-lg mt-2 font-medium">2026.04.08 — 2026.07.01</p>
        <p className="text-white/80 text-base mt-3 font-medium">請選擇你是誰</p>
      </div>

      {/* User cards */}
      <div className="w-full max-w-sm space-y-4">
        {USERS.map((u) => (
          <button
            key={u.username}
            onClick={() => handleLogin(u)}
            disabled={loadingUser !== null}
            className={`
              w-full rounded-2xl p-5 shadow-lg
              bg-gradient-to-r ${u.color} ${u.hoverColor}
              text-white font-bold
              flex items-center gap-4
              transform transition-all duration-200
              hover:scale-105 hover:shadow-xl
              active:scale-95
              disabled:opacity-60 disabled:cursor-not-allowed disabled:transform-none
              focus:outline-none focus:ring-4 focus:ring-white/40
            `}
          >
            <span className="text-5xl">{u.emoji}</span>
            <div className="flex-1 text-left">
              <div className="text-2xl font-extrabold tracking-wide">{u.displayName}</div>
              <div className="text-sm text-white/75 mt-0.5">@{u.username}</div>
            </div>
            {loadingUser === u.username ? (
              <div className="w-8 h-8 border-3 border-white border-t-transparent rounded-full animate-spin flex-shrink-0" />
            ) : (
              <span className="text-2xl flex-shrink-0">→</span>
            )}
          </button>
        ))}
      </div>

      {error && (
        <div className="mt-6 bg-red-500/90 text-white px-5 py-3 rounded-xl text-sm font-medium shadow-lg">
          ⚠️ {error}
        </div>
      )}

      {/* Footer */}
      <p className="mt-10 text-green-100/60 text-xs">
        點擊卡片即可登入 · 無需輸入密碼
      </p>
    </div>
  )
}
