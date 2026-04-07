import React, { useState, useEffect, useCallback } from 'react'
import { getLeaderboard } from '../api/index.js'
import LeaderboardTable from '../components/LeaderboardTable.jsx'

export default function LeaderboardPage() {
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  const fetchLeaderboard = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const res = await getLeaderboard()
      setData(res.data)
    } catch (err) {
      setError(err.response?.data?.error || '載入排行榜失敗')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => { fetchLeaderboard() }, [fetchLeaderboard])

  if (loading) {
    return (
      <div className="flex items-center justify-center py-24">
        <div className="w-10 h-10 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin" />
      </div>
    )
  }

  if (error) {
    return (
      <div className="text-center py-24 text-red-500">
        <div className="text-5xl mb-3">⚠️</div>
        <div className="text-sm">{error}</div>
        <button onClick={fetchLeaderboard} className="mt-4 text-sm text-emerald-600 underline">重新載入</button>
      </div>
    )
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-extrabold text-slate-800">排行榜</h1>
        <button
          onClick={fetchLeaderboard}
          className="text-xs text-slate-500 hover:text-slate-700 font-medium px-3 py-1.5 rounded-xl bg-white border border-slate-200 hover:bg-slate-50 transition-colors"
        >
          重新整理
        </button>
      </div>

      <div className="bg-gradient-to-r from-indigo-500 to-violet-500 rounded-2xl p-4 text-white">
        <div className="font-bold mb-0.5">即時排名</div>
        <div className="text-indigo-200 text-xs">得分 = 減重百分比 − 缺席扣分　每漏一天扣 0.1 分</div>
      </div>

      <LeaderboardTable rankings={data?.rankings} settlement={data?.settlement} />
    </div>
  )
}
