import React from 'react'
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  ReferenceLine,
} from 'recharts'

function CustomTooltip({ active, payload, label }) {
  if (active && payload && payload.length) {
    return (
      <div className="bg-white border border-gray-200 rounded-xl shadow-lg p-3 text-sm">
        <p className="font-semibold text-gray-700">{label}</p>
        <p className="text-green-600 font-bold">{payload[0].value.toFixed(1)} kg</p>
      </div>
    )
  }
  return null
}

export default function WeightChart({ weights, initialWeight }) {
  if (!weights || weights.length === 0) {
    return (
      <div className="flex items-center justify-center h-48 text-gray-400 text-sm">
        尚無體重資料
      </div>
    )
  }

  const data = weights.map((w) => ({
    date: new Date(w.record_date).toLocaleDateString('zh-TW', { month: 'short', day: 'numeric' }),
    weight: parseFloat(w.weight),
  }))

  const minWeight = Math.min(...data.map((d) => d.weight)) - 1
  const maxWeight = Math.max(...data.map((d) => d.weight)) + 1

  return (
    <ResponsiveContainer width="100%" height={240}>
      <LineChart data={data} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
        <XAxis
          dataKey="date"
          tick={{ fontSize: 11, fill: '#6b7280' }}
          tickLine={false}
          axisLine={false}
        />
        <YAxis
          domain={[minWeight, maxWeight]}
          tick={{ fontSize: 11, fill: '#6b7280' }}
          tickLine={false}
          axisLine={false}
          tickFormatter={(v) => `${v}kg`}
          width={45}
        />
        <Tooltip content={<CustomTooltip />} />
        {initialWeight && (
          <ReferenceLine
            y={initialWeight}
            stroke="#ef4444"
            strokeDasharray="4 4"
            label={{ value: '初始', position: 'right', fontSize: 11, fill: '#ef4444' }}
          />
        )}
        <Line
          type="monotone"
          dataKey="weight"
          stroke="#10b981"
          strokeWidth={2.5}
          dot={{ fill: '#10b981', r: 4, strokeWidth: 0 }}
          activeDot={{ r: 6, fill: '#059669' }}
        />
      </LineChart>
    </ResponsiveContainer>
  )
}
