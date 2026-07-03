import React from 'react'
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  Brush,
} from 'recharts'
import { formatDateShort, formatTokens } from '@/utils/formatters'
import { TOKEN_COLORS } from '@/utils/costCalculator'
import ChartCard from './ChartCard'

const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null
  return (
    <div className="card p-3 text-xs shadow-lg min-w-[180px]">
      <div className="font-semibold text-text-primary mb-2">{formatDateShort(label)}</div>
      {payload.map((entry) => (
        <div key={entry.dataKey} className="flex justify-between gap-4 py-0.5">
          <span style={{ color: entry.color }}>{entry.name}</span>
          <span className="text-text-primary font-mono">{formatTokens(entry.value)}</span>
        </div>
      ))}
    </div>
  )
}

export default function DailyTokensChart({ data = [], height = 280, fullScreen = false }) {
  if (!data.length) {
    return (
      <ChartCard title="Daily Token Usage" subtitle="Token breakdown over time" chartType="daily-tokens">
        <div className="flex items-center justify-center h-48 text-text-muted text-sm">
          No daily token data available
        </div>
      </ChartCard>
    )
  }

  const chart = (
    <ResponsiveContainer width="100%" height={height}>
      <AreaChart data={data} margin={{ top: 4, right: 4, left: 0, bottom: 0 }}>
        <defs>
          <linearGradient id="gradOutput" x1="0" y1="0" x2="0" y2="1">
            <stop offset="5%" stopColor={TOKEN_COLORS.output_tokens} stopOpacity={0.3} />
            <stop offset="95%" stopColor={TOKEN_COLORS.output_tokens} stopOpacity={0.02} />
          </linearGradient>
          <linearGradient id="gradHit" x1="0" y1="0" x2="0" y2="1">
            <stop offset="5%" stopColor={TOKEN_COLORS.input_cache_hit_tokens} stopOpacity={0.3} />
            <stop offset="95%" stopColor={TOKEN_COLORS.input_cache_hit_tokens} stopOpacity={0.02} />
          </linearGradient>
          <linearGradient id="gradMiss" x1="0" y1="0" x2="0" y2="1">
            <stop offset="5%" stopColor={TOKEN_COLORS.input_cache_miss_tokens} stopOpacity={0.3} />
            <stop offset="95%" stopColor={TOKEN_COLORS.input_cache_miss_tokens} stopOpacity={0.02} />
          </linearGradient>
        </defs>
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
          tickFormatter={formatTokens}
          tick={{ fill: 'var(--text-muted)', fontSize: 11 }}
          axisLine={false}
          tickLine={false}
          width={56}
        />
        <Tooltip content={<CustomTooltip />} />
        <Legend
          wrapperStyle={{ fontSize: 11, color: 'var(--text-secondary)', paddingTop: 8 }}
        />
        {data.length > 15 && <Brush dataKey="date" height={20} stroke="var(--bg-border)" fill="var(--bg-card)" travellerWidth={6} />}
        <Area
          type="monotone"
          dataKey="output_tokens"
          name="Output"
          stackId="1"
          stroke={TOKEN_COLORS.output_tokens}
          fill="url(#gradOutput)"
          strokeWidth={1.5}
        />
        <Area
          type="monotone"
          dataKey="input_cache_hit_tokens"
          name="Cache Hit"
          stackId="1"
          stroke={TOKEN_COLORS.input_cache_hit_tokens}
          fill="url(#gradHit)"
          strokeWidth={1.5}
        />
        <Area
          type="monotone"
          dataKey="input_cache_miss_tokens"
          name="Cache Miss"
          stackId="1"
          stroke={TOKEN_COLORS.input_cache_miss_tokens}
          fill="url(#gradMiss)"
          strokeWidth={1.5}
        />
      </AreaChart>
    </ResponsiveContainer>
  )

  if (fullScreen) return chart

  return (
    <ChartCard title="Daily Token Usage" subtitle="Stacked by token type" chartType="daily-tokens">
      {chart}
    </ChartCard>
  )
}
