import React, { useState, useEffect, useCallback } from 'react'
import { getDailyWeights, getInitialWeight } from '../api/index.js'
import WeightChart from '../components/WeightChart.jsx'
import WeightForm from '../components/WeightForm.jsx'
import { formatDate, formatWeight } from '../utils/calc.js'

export default function WeightHistoryPage() {
  const [weights, setWeights] = useState([])
  const [initialWeight, setInitialWeight] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [showForm, setShowForm] = useState(false)

  const fetchData = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const [weightsRes, initRes] = await Promise.all([
        getDailyWeights(),
        getInitialWeight(),
      ])
      setWeights(weightsRes.data || [])
      if (initRes.data?.weight) {
        setInitialWeight(parseFloat(initRes.data.weight))
      }
    } catch (err) {
      if (err.response?.status !== 404) {
        setError(err.response?.data?.error || '載入失敗')
      }
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => { fetchData() }, [fetchData])

  const handleWeightSuccess = () => {
    setShowForm(false)
    fetchData()
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center py-24">
        <div className="w-10 h-10 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin" />
      </div>
    )
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-extrabold text-slate-800">體重紀錄</h1>
        <button
          onClick={() => setShowForm(!showForm)}
          className={`text-sm font-bold px-4 py-2 rounded-xl transition-colors ${
            showForm
              ? 'bg-slate-200 text-slate-600'
              : 'bg-emerald-500 hover:bg-emerald-600 text-white'
          }`}
        >
          {showForm ? '取消' : '+ 新增'}
        </button>
      </div>

      {error && <div className="bg-red-50 text-red-600 p-4 rounded-xl text-sm">{error}</div>}

      {showForm && (
        <div className="bg-white rounded-2xl p-5 shadow-sm border border-slate-200">
          <h3 className="font-bold text-slate-800 mb-4">新增今日體重</h3>
          <WeightForm onSuccess={handleWeightSuccess} />
        </div>
      )}

      {/* Chart */}
      <div className="bg-white rounded-2xl p-4 shadow-sm border border-slate-200">
        <h3 className="font-semibold text-slate-600 text-sm mb-3">體重趨勢圖</h3>
        <WeightChart weights={weights} initialWeight={initialWeight} />
      </div>

      {/* Records */}
      <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
        <div className="px-5 py-3 border-b border-slate-100 flex items-center justify-between">
          <h3 className="font-semibold text-slate-700 text-sm">所有紀錄</h3>
          <span className="text-xs text-slate-400 bg-slate-100 px-2 py-0.5 rounded-full">{weights.length} 筆</span>
        </div>
        {weights.length === 0 ? (
          <div className="py-14 text-center text-slate-400">
            <div className="text-4xl mb-3">📭</div>
            <div className="text-sm">尚無體重記錄</div>
            <div className="text-xs mt-1 text-slate-300">點擊「新增」開始記錄</div>
          </div>
        ) : (
          <div className="divide-y divide-slate-50">
            {[...weights].reverse().map((w, idx) => {
              const isLatest = idx === 0
              return (
                <div key={w.id} className={`px-5 py-3.5 flex items-center justify-between ${isLatest ? 'bg-emerald-50/50' : ''}`}>
                  <div>
                    <div className="font-semibold text-slate-700 text-sm flex items-center gap-2">
                      {formatDate(w.record_date)}
                      {isLatest && <span className="text-xs bg-emerald-100 text-emerald-600 px-2 py-0.5 rounded-full font-medium">最新</span>}
                    </div>
                    <div className="text-xs text-slate-400 mt-0.5">
                      {new Date(w.record_date).toLocaleDateString('zh-TW', { weekday: 'long' })}
                    </div>
                  </div>
                  <div className="font-extrabold text-lg text-emerald-600">{formatWeight(w.weight)}</div>
                </div>
              )
            })}
          </div>
        )}
      </div>
    </div>
  )
}
