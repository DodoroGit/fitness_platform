import React, { useState } from 'react'
import { addDailyWeight } from '../api/index.js'
import { todayStr } from '../utils/calc.js'

export default function WeightForm({ onSuccess }) {
  const [weight, setWeight] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)

  const today = todayStr()

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError(null)

    const w = parseFloat(weight)
    if (isNaN(w) || w <= 0 || w > 500) {
      setError('請輸入有效體重 (0~500 kg)')
      return
    }

    setLoading(true)
    try {
      const res = await addDailyWeight({ record_date: today, weight: w })
      if (onSuccess) onSuccess(res.data)
    } catch (err) {
      setError(err.response?.data?.error || '記錄失敗，請重試')
    } finally {
      setLoading(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="text-sm text-gray-500 bg-gray-50 rounded-xl px-4 py-2">
        📅 記錄日期：<span className="font-semibold text-gray-700">{today}</span>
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
          autoFocus
          className="w-full border border-gray-300 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent"
          required
        />
      </div>
      {error && (
        <div className="text-red-500 text-sm bg-red-50 rounded-lg p-3">{error}</div>
      )}
      <button
        type="submit"
        disabled={loading}
        className="w-full bg-gradient-to-r from-green-500 to-emerald-600 text-white font-bold py-3 rounded-xl shadow-md hover:shadow-lg transform hover:scale-[1.02] transition-all disabled:opacity-60 disabled:cursor-not-allowed disabled:transform-none"
      >
        {loading ? '記錄中...' : '💾 儲存體重'}
      </button>
    </form>
  )
}
