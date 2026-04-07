import React, { useState, useEffect, useCallback } from 'react'
import { getDashboard, setInitialWeight } from '../api/index.js'
import WeightForm from '../components/WeightForm.jsx'
import { formatNum, formatWeight, todayStr } from '../utils/calc.js'

function StatCard({ label, value, sub, icon, accent = 'emerald' }) {
  const accents = {
    emerald: 'bg-emerald-50 text-emerald-600 border-emerald-100',
    red:     'bg-red-50 text-red-500 border-red-100',
    indigo:  'bg-indigo-50 text-indigo-600 border-indigo-100',
    amber:   'bg-amber-50 text-amber-600 border-amber-100',
    slate:   'bg-slate-50 text-slate-600 border-slate-100',
  }
  return (
    <div className={`rounded-2xl border p-4 ${accents[accent]}`}>
      <div className="flex items-center gap-1.5 mb-2">
        <span className="text-base">{icon}</span>
        <span className="text-xs font-semibold opacity-70">{label}</span>
      </div>
      <div className="text-xl font-extrabold">{value}</div>
      {sub && <div className="text-xs opacity-60 mt-0.5">{sub}</div>}
    </div>
  )
}

export default function DashboardPage() {
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [showWeightForm, setShowWeightForm] = useState(false)
  const [showInitForm, setShowInitForm] = useState(false)
  const [initWeight, setInitWeight] = useState('')
  const [initLoading, setInitLoading] = useState(false)
  const [initError, setInitError] = useState(null)

  const fetchDashboard = useCallback(async (showLoader = true) => {
    try {
      if (showLoader) setLoading(true)
      const res = await getDashboard()
      setData(res.data)
    } catch (err) {
      setError(err.response?.data?.error || '載入失敗')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => { fetchDashboard() }, [fetchDashboard])

  const handleWeightSuccess = () => {
    setShowWeightForm(false)
    fetchDashboard(false)
  }

  const handleInitSubmit = async (e) => {
    e.preventDefault()
    setInitError(null)
    const w = parseFloat(initWeight)
    if (isNaN(w) || w <= 0) { setInitError('請輸入有效體重'); return }
    setInitLoading(true)
    try {
      await setInitialWeight({ weight: w, recorded_date: todayStr() })
      setShowInitForm(false)
      fetchDashboard(false)
    } catch (err) {
      setInitError(err.response?.data?.error || '設定失敗')
    } finally {
      setInitLoading(false)
    }
  }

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
        <button onClick={fetchDashboard} className="mt-4 text-sm text-emerald-600 underline">重新載入</button>
      </div>
    )
  }

  if (!data) return null

  const progressPercent = data.total_days > 0
    ? Math.min(Math.round((data.days_elapsed / data.total_days) * 100), 100) : 0

  return (
    <div className="space-y-4">

      {/* Hero card */}
      <div className="bg-gradient-to-br from-emerald-500 to-teal-600 rounded-3xl p-5 text-white shadow-lg shadow-emerald-200">
        <div className="flex items-start justify-between">
          <div>
            <p className="text-emerald-100 text-sm font-medium">你好，</p>
            <h1 className="text-3xl font-extrabold mt-0.5">{data.user?.display_name}</h1>
            <p className="text-emerald-200 text-xs mt-1">{data.competition?.name}</p>
          </div>
          <div className="bg-white/20 rounded-2xl px-3 py-2 text-center min-w-[60px]">
            <div className="text-2xl font-extrabold">{data.days_remaining}</div>
            <div className="text-emerald-100 text-xs">天剩餘</div>
          </div>
        </div>

        <div className="mt-5">
          <div className="flex justify-between text-xs text-emerald-200 mb-1.5">
            <span>比賽進度</span>
            <span>{data.days_elapsed} / {data.total_days} 天</span>
          </div>
          <div className="bg-white/20 rounded-full h-2">
            <div
              className="bg-white rounded-full h-2 transition-all duration-700"
              style={{ width: `${progressPercent}%` }}
            />
          </div>
        </div>
      </div>

      {/* Today not recorded banner */}
      {data.initial_weight && !data.today_recorded && (
        <div className="bg-amber-50 border border-amber-200 rounded-2xl p-4 flex items-center justify-between">
          <div>
            <div className="font-bold text-amber-800 text-sm">今日尚未記錄體重</div>
            <div className="text-xs text-amber-600 mt-0.5">記得每天量體重喔！</div>
          </div>
          <button
            onClick={() => setShowWeightForm(true)}
            className="bg-amber-400 hover:bg-amber-500 text-white text-xs font-bold px-4 py-2 rounded-xl transition-colors"
          >
            立即記錄
          </button>
        </div>
      )}

      {/* No initial weight */}
      {!data.initial_weight && (
        <div className="bg-blue-50 border border-blue-200 rounded-2xl p-5">
          <div className="font-bold text-blue-800 mb-1">設定初始體重</div>
          <div className="text-sm text-blue-600 mb-4">請先登記比賽開始時的體重，設定後無法更改</div>
          {!showInitForm ? (
            <button
              onClick={() => setShowInitForm(true)}
              className="bg-blue-500 hover:bg-blue-600 text-white text-sm font-bold px-5 py-2.5 rounded-xl transition-colors"
            >
              立即設定
            </button>
          ) : (
            <form onSubmit={handleInitSubmit} className="space-y-3">
              <div className="text-xs text-blue-500 bg-blue-100 rounded-xl px-3 py-2">
                📅 記錄日期：<strong>{todayStr()}</strong>
              </div>
              <input
                type="number"
                step="0.1"
                min="0"
                value={initWeight}
                onChange={(e) => setInitWeight(e.target.value)}
                placeholder="輸入體重 (kg)，例：75.0"
                autoFocus
                className="w-full border border-blue-300 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-blue-400"
              />
              {initError && <div className="text-red-500 text-xs">{initError}</div>}
              <div className="flex gap-2">
                <button
                  type="submit"
                  disabled={initLoading}
                  className="flex-1 bg-blue-500 hover:bg-blue-600 text-white text-sm font-bold py-2.5 rounded-xl disabled:opacity-60 transition-colors"
                >
                  {initLoading ? '儲存中...' : '確認設定'}
                </button>
                <button
                  type="button"
                  onClick={() => setShowInitForm(false)}
                  className="px-4 bg-slate-200 text-slate-600 text-sm font-medium py-2.5 rounded-xl"
                >
                  取消
                </button>
              </div>
            </form>
          )}
        </div>
      )}

      {/* Stats */}
      {data.initial_weight && (
        <div className="grid grid-cols-2 gap-3">
          <StatCard icon="⚖️" label="初始體重" value={formatWeight(data.initial_weight)} accent="slate" />
          <StatCard icon="📉" label="目前體重" value={formatWeight(data.latest_weight)} accent="emerald" />
          <StatCard
            icon="💪"
            label="已減重"
            value={`${formatNum(data.raw_loss_percent)}%`}
            accent={data.raw_loss_percent > 0 ? 'emerald' : 'slate'}
          />
          <StatCard
            icon="📅"
            label="缺席天數"
            value={`${data.missing_days} 天`}
            sub={`扣分 -${formatNum(data.penalty_percent)}%`}
            accent={data.missing_days > 0 ? 'red' : 'emerald'}
          />
        </div>
      )}

      {/* Score */}
      {data.initial_weight && (
        <div className="bg-gradient-to-br from-indigo-500 to-violet-600 rounded-3xl p-5 text-white shadow-lg shadow-indigo-200">
          <div className="text-indigo-200 text-sm font-medium mb-1">目前得分</div>
          <div className="text-5xl font-extrabold">{formatNum(data.final_score)}<span className="text-2xl">%</span></div>
          <div className="text-indigo-300 text-xs mt-2">
            減重 {formatNum(data.raw_loss_percent)}% 　缺席扣 {formatNum(data.penalty_percent)}%
          </div>
        </div>
      )}

      {/* Record weight */}
      {data.initial_weight && !showWeightForm && (
        <button
          onClick={() => setShowWeightForm(true)}
          className="w-full bg-white border-2 border-emerald-400 text-emerald-600 font-bold py-4 rounded-2xl text-base hover:bg-emerald-50 transition-colors active:scale-98"
        >
          ⚖️ 記錄今日體重
        </button>
      )}

      {showWeightForm && (
        <div className="bg-white rounded-2xl p-5 shadow-sm border border-slate-200">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-bold text-slate-800">記錄體重</h3>
            <button onClick={() => setShowWeightForm(false)} className="text-slate-400 hover:text-slate-600 text-lg w-8 h-8 flex items-center justify-center rounded-full hover:bg-slate-100">✕</button>
          </div>
          <WeightForm onSuccess={handleWeightSuccess} />
        </div>
      )}
    </div>
  )
}
