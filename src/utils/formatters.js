/**
 * Format a number as USD cost
 */
export function formatCost(value, decimals = 4) {
  if (value === null || value === undefined || isNaN(value)) return '$0.0000'
  if (Math.abs(value) < 0.0001 && value !== 0) {
    return `$${value.toExponential(2)}`
  }
  return `$${Number(value).toFixed(decimals)}`
}

/**
 * Format large token counts (e.g., 1.2M, 543K)
 */
export function formatTokens(value) {
  if (value === null || value === undefined || isNaN(value)) return '0'
  const n = Number(value)
  if (n >= 1_000_000_000) return `${(n / 1_000_000_000).toFixed(2)}B`
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(2)}M`
  if (n >= 1_000) return `${(n / 1_000).toFixed(1)}K`
  return n.toLocaleString()
}

/**
 * Format request count
 */
export function formatRequests(value) {
  if (!value) return '0'
  return Number(value).toLocaleString()
}

/**
 * Mask an API key — show last 4 chars
 */
export function maskApiKey(key) {
  if (!key) return '••••••••'
  const str = String(key)
  if (str.length <= 4) return '••••' + str
  const visible = str.slice(-4)
  return `••••${visible}`
}

/**
 * Format a date string nicely
 */
export function formatDate(dateStr) {
  if (!dateStr) return '—'
  try {
    const d = new Date(String(dateStr))
    if (isNaN(d.getTime())) return String(dateStr)
    return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
  } catch {
    return String(dateStr)
  }
}

/**
 * Format a date for chart axis (short form)
 */
export function formatDateShort(dateStr) {
  if (!dateStr) return ''
  try {
    const d = new Date(String(dateStr))
    if (isNaN(d.getTime())) return String(dateStr)
    return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
  } catch {
    return String(dateStr)
  }
}

/**
 * Format percentage
 */
export function formatPct(value, total) {
  if (!total) return '0%'
  return `${((value / total) * 100).toFixed(1)}%`
}

/**
 * Format bytes (for file sizes)
 */
export function formatBytes(bytes) {
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
}

/**
 * Truncate long strings
 */
export function truncate(str, max = 20) {
  if (!str) return ''
  const s = String(str)
  return s.length > max ? s.slice(0, max) + '…' : s
}

/**
 * Format cost per 1K tokens
 */
export function formatCostPer1K(value) {
  if (!value) return '$0.0000'
  return `$${Number(value).toFixed(6)}`
}

/**
 * Convert pricing to per-million display
 */
export function pricingToPerMillion(pricePerToken) {
  return (pricePerToken * 1_000_000).toFixed(4)
}
