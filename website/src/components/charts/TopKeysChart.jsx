import React from 'react'
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Cell,
  ResponsiveContainer,
  LabelList,
} from 'recharts'
import { formatCost, truncate } from '@/utils/formatters'
import ChartCard from './ChartCard'

const COLORS = ['#6366f1', '#8b5cf6', '#a78bfa', '#c4b5fd', '#ddd6fe', '#ede9fe']

const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null
  return (
    <div className="card p-3 text-xs shadow-lg min-w-[200px]">
      <div className="font-semibold text-text-primary mb-2 truncate max-w-[180px]">{label}</div>
      <div className="flex justify-between gap-4">
        <span className="text-text-secondary">Total Cost</span>
        <span className="text-text-primary font-mono">{formatCost(payload[0]?.value, 6)}</span>
      </div>
      {payload[0]?.payload?.totalTokens > 0 && (
        <div className="flex justify-between gap-4 mt-1">
          <span className="text-text-secondary">Tokens</span>
          <span className="text-text-primary font-mono">
            {Number(payload[0].payload.totalTokens).toLocaleString()}
          </span>
        </div>
      )}
    </div>
  )
}

export default function TopKeysChart({ data = [], height = 280, fullScreen = false }) {
  const topData = [...data]
    .sort((a, b) => b.calculatedCost - a.calculatedCost)
    .slice(0, 8)
    .map((k) => ({ ...k, name: truncate(k.name, 22) }))

  if (!topData.length) {
    return (
      <ChartCard title="Top API Keys by Cost" subtitle="Highest spending keys" chartType="top-keys">
        <div className="flex items-center justify-center h-48 text-text-muted text-sm">
          No API key data available
        </div>
      </ChartCard>
    )
  }

  const chart = (
    <ResponsiveContainer width="100%" height={height}>
      <BarChart
        data={topData}
        layout="vertical"
        margin={{ top: 4, right: 80, left: 8, bottom: 0 }}
      >
        <CartesianGrid strokeDasharray="3 3" stroke="var(--bg-border)" horizontal={false} />
        <XAxis
          type="number"
          tickFormatter={(v) => `$${v.toFixed(4)}`}
          tick={{ fill: 'var(--text-muted)', fontSize: 10 }}
          axisLine={{ stroke: 'var(--bg-border)' }}
          tickLine={false}
        />
        <YAxis
          type="category"
          dataKey="name"
          tick={{ fill: 'var(--text-secondary)', fontSize: 11 }}
          axisLine={false}
          tickLine={false}
          width={110}
        />
        <Tooltip content={<CustomTooltip />} cursor={{ fill: 'rgba(99,102,241,0.05)' }} />
        <Bar dataKey="calculatedCost" radius={[0, 4, 4, 0]} maxBarSize={28}>
          {topData.map((_, index) => (
            <Cell key={index} fill={COLORS[index % COLORS.length]} />
          ))}
          <LabelList
            dataKey="calculatedCost"
            position="right"
            formatter={(v) => `$${v.toFixed(4)}`}
            style={{ fill: 'var(--text-secondary)', fontSize: 10 }}
          />
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  )

  if (fullScreen) return chart

  return (
    <ChartCard title="Top API Keys by Cost" subtitle="Top 8 highest-spend keys" chartType="top-keys">
      {chart}
    </ChartCard>
  )
}
