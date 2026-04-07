import React from 'react'
import { formatNum, formatWeight } from '../utils/calc.js'

const RANK_STYLES = {
  1: { card: 'bg-amber-50 border-amber-300',   badge: '🥇', score: 'text-amber-600' },
  2: { card: 'bg-slate-50 border-slate-300',   badge: '🥈', score: 'text-slate-600' },
  3: { card: 'bg-orange-50 border-orange-200', badge: '🥉', score: 'text-orange-500' },
}

export default function LeaderboardTable({ rankings, settlement }) {
  if (!rankings || rankings.length === 0) {
    return <div className="text-center text-slate-400 py-12 text-sm">尚無排名資料</div>
  }

  return (
    <div className="space-y-3">
      {rankings.map((entry) => {
        const style = RANK_STYLES[entry.rank] || { card: 'bg-white border-slate-200', badge: `#${entry.rank}`, score: 'text-slate-700' }
        return (
          <div key={entry.user.id} className={`rounded-2xl border-2 p-4 ${style.card}`}>
            {/* Top row */}
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-3">
                <span className="text-3xl leading-none">{style.badge}</span>
                <div>
                  <div className="font-extrabold text-slate-800 text-lg leading-tight">{entry.user.display_name}</div>
                  {entry.initial_weight > 0 && (
                    <div className="text-xs text-slate-400 mt-0.5">
                      {formatWeight(entry.initial_weight)} → {formatWeight(entry.latest_weight)}
                    </div>
                  )}
                </div>
              </div>
              <div className="text-right">
                <div className={`text-3xl font-extrabold ${style.score}`}>
                  {entry.initial_weight > 0 ? formatNum(entry.final_score) : '—'}<span className="text-lg">%</span>
                </div>
                <div className="text-xs text-slate-400">得分</div>
              </div>
            </div>

            {/* Stats row */}
            {entry.initial_weight > 0 && (
              <div className="grid grid-cols-3 gap-2">
                <div className="bg-white/70 rounded-xl p-2 text-center">
                  <div className="text-sm font-bold text-emerald-600">
                    {formatNum(entry.raw_loss_percent)}%
                  </div>
                  <div className="text-xs text-slate-400 mt-0.5">減重</div>
                </div>
                <div className="bg-white/70 rounded-xl p-2 text-center">
                  <div className="text-sm font-bold text-red-400">{entry.missing_days} 天</div>
                  <div className="text-xs text-slate-400 mt-0.5">缺席</div>
                </div>
                <div className="bg-white/70 rounded-xl p-2 text-center">
                  <div className="text-sm font-bold text-orange-400">-{formatNum(entry.penalty_percent)}%</div>
                  <div className="text-xs text-slate-400 mt-0.5">扣分</div>
                </div>
              </div>
            )}

            {!entry.initial_weight && (
              <div className="text-xs text-slate-400 bg-white/60 rounded-xl p-3 text-center">尚未設定初始體重</div>
            )}
          </div>
        )
      })}

      {/* Settlement */}
      {settlement && (
        <div className="mt-2 rounded-2xl overflow-hidden border border-amber-200 shadow-sm">
          <div className="bg-gradient-to-r from-amber-400 to-orange-400 px-5 py-3">
            <h3 className="font-bold text-white flex items-center gap-2">💰 結算金額預覽</h3>
            <p className="text-amber-100 text-xs mt-0.5">依目前得分計算，比賽結束後正式結算</p>
          </div>
          <div className="bg-white divide-y divide-amber-50">
            <div className="flex justify-between items-center px-5 py-3">
              <span className="text-sm text-slate-600">🥈 第二名需支付</span>
              <span className="font-extrabold text-slate-800">{settlement.second_pays.toLocaleString()} 元</span>
            </div>
            <div className="flex justify-between items-center px-5 py-3">
              <span className="text-sm text-slate-600">🥉 第三名需支付</span>
              <span className="font-extrabold text-slate-800">{settlement.third_pays.toLocaleString()} 元</span>
            </div>
            <div className="flex justify-between items-center px-5 py-4 bg-amber-50">
              <span className="font-bold text-amber-800">🥇 第一名可獲得</span>
              <span className="font-extrabold text-2xl text-amber-600">{settlement.winner_gets.toLocaleString()} 元</span>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
