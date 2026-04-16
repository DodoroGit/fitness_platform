import React, { useState } from 'react'
import { backfillDailyWeight } from '../api/index.js'

const USERS = [
  { username: 'wangwr',  display: '王偉任' },
  { username: 'huangxq', display: '黃筱喬' },
  { username: 'yanzx',   display: '顏芷嫻' },
]

export default function BackfillModal({ onClose, onSuccess }) {
  const [targetUsername, setTargetUsername] = useState('wangwr')
  const [date, setDate] = useState('')
  const [weight, setWeight] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)
  const [done, setDone] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError(null)

    const w = parseFloat(weight)
    if (isNaN(w) || w <= 0 || w > 500) {
      setError('請輸入有效體重 (0~500 kg)')
      return
    }
    if (!date) {
      setError('請選擇日期')
      return
    }

    setLoading(true)
    try {
      await backfillDailyWeight({ record_date: date, weight: w, target_username: targetUsername })
      setDone(true)
      if (onSuccess) onSuccess()
    } catch (err) {
      setError(err.response?.data?.error || '補登失敗，請重試')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center bg-black/40"
      onClick={(e) => { if (e.target === e.currentTarget) onClose() }}
    >
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-sm mx-4 p-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-base font-bold text-slate-800">補登體重</h2>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-slate-600 text-xl leading-none"
          >
            ×
          </button>
        </div>

        {done ? (
          <div className="text-center py-6">
            <div className="text-3xl mb-2">✅</div>
            <p className="text-slate-700 font-medium">補登成功！</p>
            <button
              onClick={() => { setDone(false); setWeight(''); setDate(''); setError(null) }}
              className="mt-4 text-sm text-emerald-600 font-medium hover:underline"
            >
              繼續補登
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1">對象</label>
              <div className="flex gap-2">
                {USERS.map((u) => (
                  <button
                    key={u.username}
                    type="button"
                    onClick={() => setTargetUsername(u.username)}
                    className={`flex-1 py-2 rounded-xl text-sm font-semibold border transition-colors ${
                      targetUsername === u.username
                        ? 'bg-emerald-500 text-white border-emerald-500'
                        : 'bg-white text-slate-600 border-slate-300 hover:border-emerald-400'
                    }`}
                  >
                    {u.display}
                  </button>
                ))}
              </div>
            </div>
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1">日期</label>
              <input
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="w-full border border-gray-300 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1">體重 (kg)</label>
              <input
                type="number"
                step="0.1"
                min="0"
                max="500"
                value={weight}
                onChange={(e) => setWeight(e.target.value)}
                placeholder="例：75.5"
                className="w-full border border-gray-300 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent"
                required
              />
            </div>
            {error && (
              <div className="text-red-500 text-sm bg-red-50 rounded-lg p-3">{error}</div>
            )}
            <button
              type="submit"
              disabled={loading}
              className="w-full bg-gradient-to-r from-emerald-500 to-teal-600 text-white font-bold py-3 rounded-xl shadow-md hover:shadow-lg transition-all disabled:opacity-60 disabled:cursor-not-allowed"
            >
              {loading ? '補登中...' : '💾 確認補登'}
            </button>
          </form>
        )}
      </div>
    </div>
  )
}
