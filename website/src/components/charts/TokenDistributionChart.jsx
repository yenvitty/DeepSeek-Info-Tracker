import React, { useState } from 'react'
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer, Sector } from 'recharts'
import { formatTokens, formatPct, formatCost } from '@/utils/formatters'
import { TOKEN_COLORS, TOKEN_LABELS, DEFAULT_PRICING } from '@/utils/costCalculator'
import { useStore } from '@/store/useStore'
import ChartCard from './ChartCard'

const renderActiveShape = (props) => {
  const {
    cx, cy, innerRadius, outerRadius, startAngle, endAngle,
    fill, payload, percent,
  } = props

  return (
    <g>
      {/* Token type name */}
      <text x={cx} y={cy - 22} textAnchor="middle" fill="var(--text-primary)" fontSize={13} fontWeight={600}>
        {payload.name}
      </text>
      {/* Token count */}
      <text x={cx} y={cy - 4} textAnchor="middle" fill="var(--text-secondary)" fontSize={11}>
        {formatTokens(payload.value)} tokens
      </text>
      {/* Cost */}
      <text x={cx} y={cy + 13} textAnchor="middle" fill={fill} fontSize={12} fontWeight={600}>
        {formatCost(payload.cost, 6)}
      </text>
      {/* Percentage of tokens */}
      <text x={cx} y={cy + 29} textAnchor="middle" fill="var(--text-muted)" fontSize={10}>
        {(percent * 100).toFixed(1)}% of tokens
      </text>

      {/* Expanded sector */}
      <Sector
        cx={cx} cy={cy}
        innerRadius={innerRadius}
        outerRadius={outerRadius + 8}
        startAngle={startAngle}
        endAngle={endAngle}
        fill={fill}
      />
      <Sector
        cx={cx} cy={cy}
        innerRadius={outerRadius + 12}
        outerRadius={outerRadius + 16}
        startAngle={startAngle}
        endAngle={endAngle}
        fill={fill}
        opacity={0.4}
      />
    </g>
  )
}

const CustomTooltip = ({ active, payload }) => {
  if (!active || !payload?.length) return null
  const entry = payload[0].payload
  return (
    <div className="card p-3 text-xs shadow-lg min-w-[180px] flex flex-col gap-1.5">
      <div className="flex items-center gap-2 mb-0.5">
        <div className="w-2 h-2 rounded-full" style={{ background: entry.fill }} />
        <span className="font-semibold text-text-primary">{entry.name}</span>
      </div>
      <div className="flex justify-between gap-6">
        <span className="text-text-muted">Tokens</span>
        <span className="text-text-primary font-mono">{formatTokens(entry.value)}</span>
      </div>
      <div className="flex justify-between gap-6">
        <span className="text-text-muted">Cost</span>
        <span className="font-mono font-semibold" style={{ color: entry.fill }}>
          {formatCost(entry.cost, 6)}
        </span>
      </div>
      <div className="flex justify-between gap-6">
        <span className="text-text-muted">Price/token</span>
        <span className="text-text-secondary font-mono">{entry.pricePerToken.toExponential(2)}</span>
      </div>
    </div>
  )
}

export default function TokenDistributionChart({ data, height = 280, fullScreen = false }) {
  const [activeIndex, setActiveIndex] = useState(0)
  const { settings } = useStore()
  const pricing = settings?.pricing ?? DEFAULT_PRICING

  const TOKEN_TYPES = ['output_tokens', 'input_cache_hit_tokens', 'input_cache_miss_tokens']

  const chartData = TOKEN_TYPES
    .map((type) => {
      const tokens = data?.[type] || 0
      const pricePerToken = pricing[type] ?? DEFAULT_PRICING[type] ?? 0
      return {
        name: TOKEN_LABELS[type] || type,
        type,
        value: tokens,
        cost: tokens * pricePerToken,
        pricePerToken,
        fill: TOKEN_COLORS[type],
      }
    })
    .filter((d) => d.value > 0)

  if (!chartData.length) {
    return (
      <ChartCard title="Token Distribution" subtitle="Breakdown by token type" chartType="token-distribution">
        <div className="flex items-center justify-center h-48 text-text-muted text-sm">
          No token data available
        </div>
      </ChartCard>
    )
  }

  const totalTokens = chartData.reduce((s, d) => s + d.value, 0)
  const totalCost = chartData.reduce((s, d) => s + d.cost, 0)

  const chart = (
    <div>
      <ResponsiveContainer width="100%" height={height}>
        <PieChart>
          <Pie
            activeIndex={activeIndex}
            activeShape={renderActiveShape}
            data={chartData}
            cx="50%"
            cy="50%"
            innerRadius={height * 0.22}
            outerRadius={height * 0.35}
            dataKey="value"
            onMouseEnter={(_, index) => setActiveIndex(index)}
          >
            {chartData.map((entry) => (
              <Cell key={entry.name} fill={entry.fill} stroke="transparent" />
            ))}
          </Pie>
          <Tooltip content={<CustomTooltip />} />
        </PieChart>
      </ResponsiveContainer>

      {/* Cost breakdown table */}
      <div className="mt-1 border border-bg-border rounded-xl overflow-hidden">
        {/* Header */}
        <div className="grid grid-cols-4 px-3 py-1.5 bg-bg-elevated border-b border-bg-border">
          {['Type', 'Tokens', 'Cost', '% tokens'].map((h) => (
            <div key={h} className="text-xs text-text-muted font-medium">{h}</div>
          ))}
        </div>

        {/* Rows */}
        {chartData.map((d, i) => (
          <button
            key={d.name}
            onClick={() => setActiveIndex(i)}
            className={`
              grid grid-cols-4 w-full px-3 py-2 text-left transition-colors
              border-b border-bg-border last:border-0
              ${activeIndex === i ? 'bg-bg-hover' : 'hover:bg-bg-elevated/50'}
            `}
          >
            {/* Type */}
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 rounded-full shrink-0" style={{ background: d.fill }} />
              <span className="text-xs font-medium text-text-primary">{d.name}</span>
            </div>

            {/* Tokens */}
            <div className="text-xs font-mono text-text-secondary">
              {formatTokens(d.value)}
            </div>

            {/* Cost */}
            <div className="text-xs font-mono font-semibold" style={{ color: d.fill }}>
              {formatCost(d.cost, 6)}
            </div>

            {/* % of tokens */}
            <div className="flex items-center gap-1.5">
              <div className="flex-1 h-1 bg-bg-border rounded-full overflow-hidden">
                <div
                  className="h-full rounded-full"
                  style={{ width: `${(d.value / totalTokens) * 100}%`, background: d.fill }}
                />
              </div>
              <span className="text-xs text-text-muted w-9 text-right">
                {formatPct(d.value, totalTokens)}
              </span>
            </div>
          </button>
        ))}

        {/* Total row */}
        <div className="grid grid-cols-4 px-3 py-2 bg-bg-elevated border-t border-bg-border">
          <div className="text-xs font-semibold text-text-secondary">Total</div>
          <div className="text-xs font-mono font-semibold text-text-primary">{formatTokens(totalTokens)}</div>
          <div className="text-xs font-mono font-semibold text-text-primary">{formatCost(totalCost, 6)}</div>
          <div className="text-xs text-text-muted">100%</div>
        </div>
      </div>
    </div>
  )

  if (fullScreen) return chart

  return (
    <ChartCard title="Token Distribution" subtitle="Hover segments · click rows to highlight" chartType="token-distribution">
      {chart}
    </ChartCard>
  )
}
