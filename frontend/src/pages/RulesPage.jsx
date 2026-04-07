import React, { useState, useEffect } from 'react'
import { getRules } from '../api/index.js'

const RULES = [
  {
    icon: '📅',
    title: '比賽期間',
    color: 'bg-blue-50 border-blue-100',
    iconBg: 'bg-blue-100 text-blue-600',
  },
  {
    icon: '⚖️',
    title: '初始體重',
    color: 'bg-purple-50 border-purple-100',
    iconBg: 'bg-purple-100 text-purple-600',
  },
  {
    icon: '📝',
    title: '每日記錄',
    color: 'bg-emerald-50 border-emerald-100',
    iconBg: 'bg-emerald-100 text-emerald-600',
  },
  {
    icon: '📉',
    title: '減重計算',
    color: 'bg-teal-50 border-teal-100',
    iconBg: 'bg-teal-100 text-teal-600',
  },
  {
    icon: '⚠️',
    title: '缺席扣分',
    color: 'bg-red-50 border-red-100',
    iconBg: 'bg-red-100 text-red-500',
  },
  {
    icon: '🏆',
    title: '最終得分',
    color: 'bg-indigo-50 border-indigo-100',
    iconBg: 'bg-indigo-100 text-indigo-600',
  },
  {
    icon: '🥇',
    title: '排名方式',
    color: 'bg-amber-50 border-amber-100',
    iconBg: 'bg-amber-100 text-amber-600',
  },
  {
    icon: '💰',
    title: '結算方式',
    color: 'bg-orange-50 border-orange-100',
    iconBg: 'bg-orange-100 text-orange-600',
  },
]

export default function RulesPage() {
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    getRules()
      .then((res) => setData(res.data))
      .catch(() => {})
      .finally(() => setLoading(false))
  }, [])

  if (loading) {
    return (
      <div className="flex items-center justify-center py-24">
        <div className="w-10 h-10 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin" />
      </div>
    )
  }

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-extrabold text-slate-800">比賽規則</h1>

      {/* Competition banner */}
      {data?.competition && (
        <div className="bg-gradient-to-r from-emerald-500 to-teal-500 rounded-2xl p-4 text-white shadow-md shadow-emerald-200">
          <div className="font-bold text-lg">{data.competition.name}</div>
          <div className="flex gap-4 mt-2 text-emerald-100 text-sm">
            <span>開始 {new Date(data.competition.start_date).toLocaleDateString('zh-TW')}</span>
            <span>·</span>
            <span>結束 {new Date(data.competition.end_date).toLocaleDateString('zh-TW')}</span>
          </div>
        </div>
      )}

      {/* Rules */}
      <div className="space-y-3">
        {data?.rules?.map((rule, idx) => {
          const meta = RULES[idx] || { icon: '📌', color: 'bg-slate-50 border-slate-100', iconBg: 'bg-slate-100 text-slate-500' }
          return (
            <div key={idx} className={`rounded-2xl border p-4 ${meta.color}`}>
              <div className="flex items-start gap-3">
                <div className={`w-9 h-9 rounded-xl flex items-center justify-center text-lg flex-shrink-0 ${meta.iconBg}`}>
                  {meta.icon}
                </div>
                <div>
                  <div className="font-bold text-slate-800 mb-1">{rule.title}</div>
                  <div className="text-sm text-slate-600 leading-relaxed">{rule.description}</div>
                </div>
              </div>
            </div>
          )
        })}
      </div>

      {/* Summary */}
      <div className="bg-slate-800 rounded-2xl p-5 text-white">
        <h3 className="font-bold mb-3 text-slate-200">重點整理</h3>
        <div className="space-y-2 text-sm text-slate-300">
          <div className="flex items-center gap-2">
            <span className="w-5 h-5 bg-slate-700 rounded-full flex items-center justify-center text-xs font-bold text-white flex-shrink-0">1</span>
            每天記錄體重，漏記一天扣 0.1 分
          </div>
          <div className="flex items-center gap-2">
            <span className="w-5 h-5 bg-slate-700 rounded-full flex items-center justify-center text-xs font-bold text-white flex-shrink-0">2</span>
            減重比例越高、缺席越少，得分越高
          </div>
          <div className="flex items-center gap-2">
            <span className="w-5 h-5 bg-slate-700 rounded-full flex items-center justify-center text-xs font-bold text-white flex-shrink-0">3</span>
            第一名得分決定其他人要支付多少錢
          </div>
        </div>
      </div>
    </div>
  )
}
