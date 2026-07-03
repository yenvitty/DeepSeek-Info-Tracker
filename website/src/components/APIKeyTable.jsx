import React, { useState } from 'react'
import { useStore } from '@/store/useStore'
import { formatCost, formatTokens, maskApiKey, formatCostPer1K } from '@/utils/formatters'
import { getDailyTokenStats, filterAmountData } from '@/utils/costCalculator'
import { exportCSV, exportJSON } from '@/utils/exportUtils'
import {
  LineChart, Line, ResponsiveContainer, Tooltip,
} from 'recharts'

// Mini sparkline
function Sparkline({ data, dataKey, color = '#6366f1' }) {
  if (!data?.length) return <span className="text-text-muted text-xs">—</span>
  return (
    <ResponsiveContainer width={80} height={30}>
      <LineChart data={data}>
        <Line type="monotone" dataKey={dataKey} stroke={color} strokeWidth={1.5} dot={false} />
        <Tooltip
          content={({ active, payload, label }) =>
            active && payload?.length ? (
              <div className="card px-2 py-1.5 text-xs flex flex-col gap-0.5">
                {label && <div className="text-text-muted font-mono">{label}</div>}
                <div className="text-chart-blue font-medium">{formatTokens(payload[0].value)} output</div>
              </div>
            ) : null
          }
        />
      </LineChart>
    </ResponsiveContainer>
  )
}

// Expanded row: daily breakdown for one API key
function ExpandedRow({ keyData, amountData }) {
  const keyRows = amountData.filter((r) => r.api_key_name === keyData.name || r.api_key === keyData.apiKey)
  const daily = getDailyTokenStats(keyRows)
  const hasDates = daily.length > 0

  return (
    <tr>
      <td colSpan={9} className="p-0">
        <div className="bg-bg-elevated mx-4 my-2 rounded-xl border border-bg-border overflow-hidden animate-slide-up">
          <div className="p-4 border-b border-bg-border flex items-center gap-3">
            <div className="font-mono text-xs text-text-muted">{keyData.apiKey}</div>
            <div className="badge-blue">{keyData.name}</div>
          </div>

          {/* Token breakdown */}
          <div className="p-4 grid grid-cols-3 gap-4 border-b border-bg-border">
            {[
              { label: 'Output Tokens', value: keyData.output_tokens, color: '#6366f1' },
              { label: 'Cache Hit', value: keyData.input_cache_hit_tokens, color: '#10b981' },
              { label: 'Cache Miss', value: keyData.input_cache_miss_tokens, color: '#f59e0b' },
            ].map((stat) => (
              <div key={stat.label} className="card p-3">
                <div className="text-xs text-text-muted mb-1">{stat.label}</div>
                <div className="text-base font-semibold" style={{ color: stat.color }}>
                  {formatTokens(stat.value)}
                </div>
              </div>
            ))}
          </div>

          {/* Daily breakdown table (if date data exists) */}
          {hasDates ? (
            <div className="p-4">
              <div className="section-title mb-3">Daily Breakdown</div>
              <div className="overflow-x-auto">
                <table className="w-full text-xs border-collapse">
                  <thead>
                    <tr>
                      {['Date', 'Output', 'Cache Hit', 'Cache Miss', 'Requests'].map((h) => (
                        <th key={h} className="text-left py-2 pr-4 text-text-muted font-medium"
                          style={{ borderBottom: '1px solid var(--bg-border)' }}>{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {daily.map((d) => (
                      <tr key={d.date} className="hover:bg-bg-hover transition-colors group">
                        <td className="py-2 pr-4 font-mono text-text-secondary"
                          style={{ borderBottom: '1px solid var(--bg-border)' }}>{d.date}</td>
                        <td className="py-2 pr-4 text-chart-blue"
                          style={{ borderBottom: '1px solid var(--bg-border)' }}>{formatTokens(d.output_tokens)}</td>
                        <td className="py-2 pr-4 text-chart-emerald"
                          style={{ borderBottom: '1px solid var(--bg-border)' }}>{formatTokens(d.input_cache_hit_tokens)}</td>
                        <td className="py-2 pr-4 text-chart-amber"
                          style={{ borderBottom: '1px solid var(--bg-border)' }}>{formatTokens(d.input_cache_miss_tokens)}</td>
                        <td className="py-2 pr-4 text-text-secondary"
                          style={{ borderBottom: '1px solid var(--bg-border)' }}>{d.request_count?.toLocaleString() || '0'}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          ) : (
            <div className="p-4 text-sm text-text-muted">
              No daily date breakdown available in the CSV. Showing monthly totals only.
            </div>
          )}

          {/* Export buttons */}
          <div className="p-4 border-t border-bg-border flex gap-2">
            <button onClick={() => exportCSV(keyRows, `${keyData.name}.csv`)} className="btn-secondary text-xs py-1.5">
              Export CSV
            </button>
            <button onClick={() => exportJSON({ key: keyData, daily, raw: keyRows }, `${keyData.name}.json`)} className="btn-secondary text-xs py-1.5">
              Export JSON
            </button>
          </div>
        </div>
      </td>
    </tr>
  )
}

export default function APIKeyTable({ keyStats = [], amountData = [] }) {
  const { settings, pinnedKeys, togglePinKey, expandedKeys, toggleExpandKey } = useStore()
  const [revealedKeys, setRevealedKeys] = useState({})
  const [sortBy, setSortBy] = useState('calculatedCost')
  const [sortDir, setSortDir] = useState('desc')

  const toggleReveal = (name) => {
    if (!settings.maskKeys) return
    const confirmed = window.confirm(`Reveal the full API key for "${name}"?`)
    if (confirmed) {
      setRevealedKeys((p) => ({ ...p, [name]: true }))
    }
  }

  const toggleSort = (col) => {
    if (sortBy === col) setSortDir((d) => (d === 'asc' ? 'desc' : 'asc'))
    else { setSortBy(col); setSortDir('desc') }
  }

  // Sort: pinned first, then by column
  const sorted = [...keyStats].sort((a, b) => {
    const aPinned = pinnedKeys.includes(a.name)
    const bPinned = pinnedKeys.includes(b.name)
    if (aPinned !== bPinned) return aPinned ? -1 : 1
    const aVal = a[sortBy] ?? 0
    const bVal = b[sortBy] ?? 0
    const cmp = typeof aVal === 'string' ? aVal.localeCompare(bVal) : aVal - bVal
    return sortDir === 'asc' ? cmp : -cmp
  })

  const SortIcon = ({ col }) => {
    if (sortBy !== col) return <span className="text-text-muted opacity-30">↕</span>
    return <span className="text-accent">{sortDir === 'asc' ? '↑' : '↓'}</span>
  }

  const columns = [
    { key: 'name', label: 'API Key Name' },
    { key: 'apiKey', label: 'Key (masked)' },
    { key: 'input_cache_hit_tokens', label: 'Cache Hit' },
    { key: 'input_cache_miss_tokens', label: 'Cache Miss' },
    { key: 'output_tokens', label: 'Output' },
    { key: 'request_count', label: 'Requests' },
    { key: 'calculatedCost', label: 'Total Cost' },
    { key: 'costPer1KTokens', label: '$/1K Tokens' },
  ]

  if (!keyStats.length) {
    return (
      <div className="card p-8 flex flex-col items-center gap-3 text-center">
        <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="var(--bg-border)" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
          <rect x="3" y="3" width="18" height="18" rx="2" ry="2" />
          <line x1="3" y1="9" x2="21" y2="9" />
          <line x1="3" y1="15" x2="21" y2="15" />
          <line x1="9" y1="9" x2="9" y2="21" />
        </svg>
        <div className="text-text-muted text-sm">No API key data to display</div>
      </div>
    )
  }

  return (
    <div className="card overflow-hidden">
      {/* Table header */}
      <div className="p-4 border-b border-bg-border flex items-center justify-between gap-2">
        <div>
          <h3 className="text-sm font-semibold text-text-primary">API Key Breakdown</h3>
          <p className="text-xs text-text-muted mt-0.5">{keyStats.length} key{keyStats.length !== 1 ? 's' : ''} tracked</p>
        </div>
        <div className="flex gap-2">
          <button
            onClick={() => exportCSV(keyStats.map(k => ({ name: k.name, output: k.output_tokens, cacheHit: k.input_cache_hit_tokens, cacheMiss: k.input_cache_miss_tokens, requests: k.request_count, cost: k.calculatedCost })), 'api-keys.csv')}
            className="btn-secondary text-xs py-1.5"
          >
            Export CSV
          </button>
          <button
            onClick={() => exportJSON(keyStats, 'api-keys.json')}
            className="btn-secondary text-xs py-1.5"
          >
            Export JSON
          </button>
        </div>
      </div>

      {/* Scrollable table */}
      <div className="overflow-x-auto">
        <table className="w-full text-xs min-w-[800px]">
          <thead>
            <tr className="bg-bg-elevated" style={{ borderBottom: '1px solid var(--bg-border)' }}>
              <th className="w-8 p-3" />
              {columns.map((col) => (
                <th
                  key={col.key}
                  onClick={() => toggleSort(col.key)}
                  className="text-left py-3 px-3 text-text-muted font-medium cursor-pointer select-none hover:text-text-secondary transition-colors whitespace-nowrap"
                >
                  {col.label} <SortIcon col={col.key} />
                </th>
              ))}
              <th className="py-3 px-3 text-text-muted font-medium text-left">Trend</th>
              <th className="py-3 px-3 text-text-muted font-medium text-left">Actions</th>
            </tr>
          </thead>
          <tbody>
            {sorted.map((key) => {
              const isPinned = pinnedKeys.includes(key.name)
              const isExpanded = expandedKeys.includes(key.name)
              const isRevealed = revealedKeys[key.name]
              const keyRows = amountData.filter((r) => r.api_key_name === key.name)
              const dailyData = getDailyTokenStats(keyRows)

              return (
                <React.Fragment key={key.name}>
                  <tr className={`table-row ${isPinned ? 'bg-accent/5' : ''}`}>
                    {/* Expand toggle */}
                    <td className="p-3 text-center">
                      <button
                        onClick={() => toggleExpandKey(key.name)}
                        className="text-text-muted hover:text-text-primary transition-colors"
                        title={isExpanded ? 'Collapse' : 'Expand'}
                      >
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"
                          style={{ transform: isExpanded ? 'rotate(90deg)' : 'none', transition: 'transform 0.15s' }}>
                          <polyline points="9 18 15 12 9 6" />
                        </svg>
                      </button>
                    </td>

                    {/* Name */}
                    <td className="py-3 px-3">
                      <div className="flex items-center gap-2">
                        {isPinned && (
                          <svg width="10" height="10" viewBox="0 0 24 24" fill="#6366f1" stroke="none">
                            <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
                          </svg>
                        )}
                        <span className="font-medium text-text-primary">{key.name}</span>
                      </div>
                    </td>

                    {/* Masked key */}
                    <td className="py-3 px-3">
                      <button
                        onClick={() => toggleReveal(key.name)}
                        className="font-mono text-text-muted hover:text-text-secondary transition-colors"
                        title="Click to reveal"
                      >
                        {!settings.maskKeys || isRevealed ? key.apiKey : maskApiKey(key.apiKey)}
                      </button>
                    </td>

                    {/* Tokens */}
                    <td className="py-3 px-3 text-chart-emerald">{formatTokens(key.input_cache_hit_tokens)}</td>
                    <td className="py-3 px-3 text-chart-amber">{formatTokens(key.input_cache_miss_tokens)}</td>
                    <td className="py-3 px-3 text-chart-blue">{formatTokens(key.output_tokens)}</td>
                    <td className="py-3 px-3 text-text-secondary">{key.request_count?.toLocaleString() || '0'}</td>

                    {/* Cost */}
                    <td className="py-3 px-3 font-semibold text-text-primary">{formatCost(key.calculatedCost, 6)}</td>
                    <td className="py-3 px-3 text-text-muted font-mono">{formatCostPer1K(key.costPer1KTokens)}</td>

                    {/* Sparkline */}
                    <td className="py-3 px-3">
                      {dailyData.length > 1 ? (
                        <Sparkline
                          data={dailyData}
                          dataKey="output_tokens"
                          color="#6366f1"
                        />
                      ) : (
                        <span className="text-text-muted">—</span>
                      )}
                    </td>

                    {/* Actions */}
                    <td className="py-3 px-3">
                      <div className="flex items-center gap-1">
                        <button
                          onClick={() => togglePinKey(key.name)}
                          title={isPinned ? 'Unpin' : 'Pin'}
                          className={`p-1 rounded-md transition-colors ${isPinned ? 'text-accent hover:text-accent/70' : 'text-text-muted hover:text-text-secondary'}`}
                        >
                          <svg width="13" height="13" viewBox="0 0 24 24" fill={isPinned ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                            <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
                          </svg>
                        </button>
                        <button
                          onClick={() => exportCSV(
                            amountData.filter((r) => r.api_key_name === key.name),
                            `${key.name}.csv`
                          )}
                          title="Export key data"
                          className="p-1 rounded-md text-text-muted hover:text-text-secondary transition-colors"
                        >
                          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                            <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                            <polyline points="7 10 12 15 17 10" />
                            <line x1="12" y1="15" x2="12" y2="3" />
                          </svg>
                        </button>
                      </div>
                    </td>
                  </tr>

                  {/* Expanded row */}
                  {isExpanded && (
                    <ExpandedRow keyData={key} amountData={amountData} />
                  )}
                </React.Fragment>
              )
            })}
          </tbody>
        </table>
      </div>
    </div>
  )
}
