import React, { useState } from 'react'
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  Brush,
  ReferenceLine,
} from 'recharts'
import { formatDateShort, formatCost, formatDate } from '@/utils/formatters'
import ChartCard from './ChartCard'

const MODEL_COLORS = ['#6366f1', '#10b981', '#f59e0b', '#f43f5e', '#06b6d4', '#8b5cf6']

function AccordionSection({ title, preview, children, defaultOpen = false }) {
  const [open, setOpen] = useState(defaultOpen)
  return (
    <div className="border border-bg-border rounded-xl overflow-hidden">
      <button
        onClick={() => setOpen((v) => !v)}
        className="w-full flex items-center justify-between px-3 py-2.5 bg-bg-elevated hover:bg-bg-hover transition-colors text-left"
      >
        <div className="flex items-center gap-2">
          <svg
            width="13" height="13" viewBox="0 0 24 24" fill="none"
            stroke="var(--text-muted)" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"
            style={{ transform: open ? 'rotate(90deg)' : 'none', transition: 'transform 0.2s ease' }}
          >
            <polyline points="9 18 15 12 9 6" />
          </svg>
          <span className="text-xs font-semibold text-text-secondary">{title}</span>
        </div>
        <span className="text-xs text-text-muted font-mono">{preview}</span>
      </button>

      <div
        style={{
          maxHeight: open ? '600px' : '0px',
          overflow: 'hidden',
          transition: 'max-height 0.25s ease',
        }}
      >
        <div className="border-t border-bg-border">
          {children}
        </div>
      </div>
    </div>
  )
}

function CostSummary({ data }) {
  const totalCost = data.reduce((s, d) => s + d.totalCost, 0)
  const avgCost = data.length ? totalCost / data.length : 0
  const peak = data.reduce((best, d) => d.totalCost > best.totalCost ? d : best, data[0])
  const lowest = data.reduce((best, d) => d.totalCost < best.totalCost ? d : best, data[0])

  // Trend: compare avg of first half vs second half
  const mid = Math.floor(data.length / 2)
  const firstHalfAvg = mid > 0 ? data.slice(0, mid).reduce((s, d) => s + d.totalCost, 0) / mid : 0
  const secondHalfAvg = mid > 0 ? data.slice(mid).reduce((s, d) => s + d.totalCost, 0) / (data.length - mid) : 0
  const trendUp = secondHalfAvg >= firstHalfAvg
  const trendPct = firstHalfAvg > 0 ? Math.abs(((secondHalfAvg - firstHalfAvg) / firstHalfAvg) * 100).toFixed(1) : null

  // Model totals
  const modelTotals = {}
  for (const d of data) {
    for (const [model, cost] of Object.entries(d.byModel || {})) {
      modelTotals[model] = (modelTotals[model] || 0) + cost
    }
  }
  const modelRows = Object.entries(modelTotals).sort(([, a], [, b]) => b - a)

  const stats = [
    { label: 'Total', value: formatCost(totalCost), color: '#6366f1' },
    { label: 'Avg / day', value: formatCost(avgCost), color: 'var(--text-secondary)' },
    { label: 'Peak day', value: formatCost(peak.totalCost), sub: formatDate(peak.date), color: '#f43f5e' },
    { label: 'Lowest day', value: formatCost(lowest.totalCost), sub: formatDate(lowest.date), color: '#10b981' },
  ]

  return (
    <div className="flex flex-col gap-2 mt-3">
      {/* Section 1: Cost Stats */}
      <AccordionSection
        title="Cost Stats"
        preview={`${formatCost(totalCost)} total · ${data.length}d`}
      >
        <div className="p-3 flex flex-col gap-3">
          <div className="grid grid-cols-4 gap-2">
            {stats.map((s) => (
              <div key={s.label} className="bg-bg-elevated border border-bg-border rounded-lg px-3 py-2">
                <div className="text-xs text-text-muted mb-1">{s.label}</div>
                <div className="text-sm font-semibold font-mono" style={{ color: s.color }}>{s.value}</div>
                {s.sub && <div className="text-xs text-text-muted mt-0.5 truncate">{s.sub}</div>}
              </div>
            ))}
          </div>

          {trendPct !== null && data.length > 3 && (
            <div className={`flex items-center gap-1.5 text-xs px-2.5 py-1.5 rounded-lg w-fit border ${trendUp ? 'bg-status-error/5 border-status-error/20 text-status-error' : 'bg-status-success/5 border-status-success/20 text-status-success'}`}>
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                {trendUp
                  ? <><line x1="12" y1="19" x2="12" y2="5"/><polyline points="5 12 12 5 19 12"/></>
                  : <><line x1="12" y1="5" x2="12" y2="19"/><polyline points="19 12 12 19 5 12"/></>
                }
              </svg>
              Spend {trendUp ? 'up' : 'down'} {trendPct}% vs first half of period
            </div>
          )}
        </div>
      </AccordionSection>

      {/* Section 2: Model Breakdown */}
      {modelRows.length > 0 && (
        <AccordionSection
          title="By Model"
          preview={`${modelRows.length} model${modelRows.length !== 1 ? 's' : ''}`}
        >
          <div className="grid grid-cols-3 px-3 py-1.5 bg-bg-elevated border-b border-bg-border">
            {['Model', 'Cost', '% share'].map((h) => (
              <div key={h} className="text-xs text-text-muted font-medium">{h}</div>
            ))}
          </div>
          {modelRows.map(([model, cost], i) => (
            <div key={model} className="grid grid-cols-3 px-3 py-2 border-b border-bg-border last:border-0 hover:bg-bg-elevated/50 transition-colors">
              <div className="flex items-center gap-2 min-w-0">
                <div className="w-2 h-2 rounded-full shrink-0" style={{ background: MODEL_COLORS[i % MODEL_COLORS.length] }} />
                <span className="text-xs text-text-primary truncate">{model}</span>
              </div>
              <div className="text-xs font-mono font-semibold" style={{ color: MODEL_COLORS[i % MODEL_COLORS.length] }}>
                {formatCost(cost, 4)}
              </div>
              <div className="flex items-center gap-1.5">
                <div className="flex-1 h-1 bg-bg-border rounded-full overflow-hidden">
                  <div
                    className="h-full rounded-full"
                    style={{ width: `${(cost / totalCost) * 100}%`, background: MODEL_COLORS[i % MODEL_COLORS.length] }}
                  />
                </div>
                <span className="text-xs text-text-muted w-9 text-right">
                  {((cost / totalCost) * 100).toFixed(1)}%
                </span>
              </div>
            </div>
          ))}
          <div className="grid grid-cols-3 px-3 py-2 bg-bg-elevated border-t border-bg-border">
            <div className="text-xs font-semibold text-text-secondary">Total</div>
            <div className="text-xs font-mono font-semibold text-text-primary">{formatCost(totalCost, 4)}</div>
            <div className="text-xs text-text-muted">100%</div>
          </div>
        </AccordionSection>
      )}
    </div>
  )
}

const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null
  return (
    <div className="card p-3 text-xs shadow-lg min-w-[160px]">
      <div className="font-semibold text-text-primary mb-2">{formatDateShort(label)}</div>
      {payload.map((entry) => (
        <div key={entry.dataKey} className="flex justify-between gap-4 py-0.5">
          <span style={{ color: entry.color }}>{entry.name}</span>
          <span className="text-text-primary font-mono">{formatCost(entry.value)}</span>
        </div>
      ))}
    </div>
  )
}

export default function CostTrendChart({ data = [], alertThreshold = null, height = 280, fullScreen = false }) {
  const [showModels, setShowModels] = useState(false)

  if (!data.length) {
    return (
      <ChartCard title="Daily Cost Trend" subtitle="Cost over time" chartType="cost-trend">
        <div className="flex items-center justify-center h-48 text-text-muted text-sm">
          No cost data available
        </div>
      </ChartCard>
    )
  }

  // Collect all model keys
  const modelKeys = [...new Set(data.flatMap((d) => Object.keys(d.byModel || {})))]

  // Flatten model data into rows
  const chartData = data.map((d) => ({
    date: d.date,
    totalCost: d.totalCost,
    ...Object.fromEntries(modelKeys.map((m) => [m, d.byModel?.[m] || 0])),
  }))

  const chart = (
    <div>
      {/* Toggle */}
      <div className="flex gap-2 mb-3">
        <button
          onClick={() => setShowModels(false)}
          className={`text-xs px-2.5 py-1 rounded-md transition-colors ${!showModels ? 'bg-accent text-white' : 'text-text-muted hover:text-text-secondary'}`}
        >
          Total
        </button>
        {modelKeys.length > 0 && (
          <button
            onClick={() => setShowModels(true)}
            className={`text-xs px-2.5 py-1 rounded-md transition-colors ${showModels ? 'bg-accent text-white' : 'text-text-muted hover:text-text-secondary'}`}
          >
            By Model
          </button>
        )}
      </div>

      <ResponsiveContainer width="100%" height={height}>
        <LineChart data={chartData} margin={{ top: 4, right: 4, left: 0, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="var(--bg-border)" />
          <XAxis
            dataKey="date"
            tickFormatter={formatDateShort}
            tick={{ fill: 'var(--text-muted)', fontSize: 11 }}
            axisLine={{ stroke: 'var(--bg-border)' }}
            tickLine={false}
            interval="preserveStartEnd"
          />
          <YAxis
            tickFormatter={(v) => `$${v.toFixed(2)}`}
            tick={{ fill: 'var(--text-muted)', fontSize: 11 }}
            axisLine={false}
            tickLine={false}
            width={60}
          />
          <Tooltip content={<CustomTooltip />} />
          <Legend wrapperStyle={{ fontSize: 11, color: 'var(--text-secondary)', paddingTop: 8 }} />
          {data.length > 15 && (
            <Brush dataKey="date" height={20} stroke="var(--bg-border)" fill="var(--bg-card)" travellerWidth={6} />
          )}
          {alertThreshold && (
            <ReferenceLine
              y={alertThreshold}
              stroke="#ef4444"
              strokeDasharray="6 3"
              label={{ value: 'Alert', fill: '#ef4444', fontSize: 10, position: 'insideTopRight' }}
            />
          )}

          {!showModels ? (
            <Line
              type="monotone"
              dataKey="totalCost"
              name="Total Cost"
              stroke="#6366f1"
              strokeWidth={2}
              dot={data.length < 10 ? { r: 4, fill: '#6366f1' } : false}
              activeDot={{ r: 5, fill: '#6366f1', stroke: 'var(--bg-elevated)', strokeWidth: 2 }}
            />
          ) : (
            modelKeys.map((model, i) => (
              <Line
                key={model}
                type="monotone"
                dataKey={model}
                name={model}
                stroke={MODEL_COLORS[i % MODEL_COLORS.length]}
                strokeWidth={1.5}
                dot={false}
                activeDot={{ r: 4 }}
              />
            ))
          )}
        </LineChart>
      </ResponsiveContainer>
    </div>
  )

  if (fullScreen) return chart

  return (
    <ChartCard title="Daily Cost Trend" subtitle="Cost per day from CSV data" chartType="cost-trend">
      {chart}
      <CostSummary data={data} />
    </ChartCard>
  )
}
