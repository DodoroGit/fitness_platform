/**
 * Format a number to fixed decimal places
 */
export function formatNum(n, decimals = 2) {
  if (n == null || isNaN(n)) return '—'
  return Number(n).toFixed(decimals)
}

/**
 * Format a date to YYYY-MM-DD
 */
export function formatDate(date) {
  if (!date) return '—'
  const d = new Date(date)
  const y = d.getFullYear()
  const m = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${y}-${m}-${day}`
}

/**
 * Get today's date as YYYY-MM-DD
 */
export function todayStr() {
  const d = new Date()
  const y = d.getFullYear()
  const m = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${y}-${m}-${day}`
}

/**
 * Format kg weight
 */
export function formatWeight(w) {
  if (w == null || isNaN(w)) return '—'
  return `${formatNum(w)} kg`
}

/**
 * Format percentage
 */
export function formatPercent(p) {
  if (p == null || isNaN(p)) return '—'
  const n = Number(p)
  const sign = n > 0 ? '+' : ''
  return `${sign}${formatNum(p)}%`
}

/**
 * Rank badge emoji
 */
export function rankBadge(rank) {
  if (rank === 1) return '🥇'
  if (rank === 2) return '🥈'
  if (rank === 3) return '🥉'
  return `#${rank}`
}
