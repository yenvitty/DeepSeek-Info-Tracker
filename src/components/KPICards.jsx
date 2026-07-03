import React from 'react'
import { formatCost, formatTokens, formatRequests, truncate } from '@/utils/formatters'

function KPICard({ label, value, sub, icon, accent = false, alert = false }) {
  return (
    <div className={`kpi-card ${alert ? 'border-status-error/30' : ''}`}>
      <div className="flex items-center justify-between">
        <span className="section-title">{label}</span>
        <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${alert ? 'bg-status-error/10' : 'bg-accent/10'}`}>
          {icon}
        </div>
      </div>
      <div>
        <div className={`text-2xl font-bold ${alert ? 'text-status-error' : 'text-text-primary'}`}>
          {value}
        </div>
        {sub && <div className="text-xs text-text-muted mt-0.5">{sub}</div>}
      </div>
    </div>
  )
}

export default function KPICards({ kpis }) {
  if (!kpis) return null

  const {
    totalCost,
    totalTokens,
    totalRequests,
    avgCostPerDay,
    highestCostKeyName,
    highestCostKeyAmount,
    daysCount,
    apiKeyCount,
  } = kpis

  const cards = [
    {
      label: 'Total Cost',
      value: formatCost(totalCost),
      sub: `${daysCount} day${daysCount !== 1 ? 's' : ''} tracked`,
      icon: (
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#6366f1" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <line x1="12" y1="1" x2="12" y2="23" />
          <path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6" />
        </svg>
      ),
    },
    {
      label: 'Total Tokens',
      value: formatTokens(totalTokens),
      sub: 'Input + Output combined',
      icon: (
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#10b981" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <polyline points="22 12 18 12 15 21 9 3 6 12 2 12" />
        </svg>
      ),
    },
    {
      label: 'Total Requests',
      value: formatRequests(totalRequests),
      sub: `Across ${apiKeyCount} API key${apiKeyCount !== 1 ? 's' : ''}`,
      icon: (
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#f59e0b" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
        </svg>
      ),
    },
    {
      label: 'Avg Cost / Day',
      value: formatCost(avgCostPerDay),
      sub: daysCount > 0 ? `Over ${daysCount} days` : 'No daily data',
      icon: (
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#06b6d4" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
          <line x1="16" y1="2" x2="16" y2="6" />
          <line x1="8" y1="2" x2="8" y2="6" />
          <line x1="3" y1="10" x2="21" y2="10" />
        </svg>
      ),
    },
    {
      label: 'Highest Cost Key',
      value: truncate(highestCostKeyName, 18),
      sub: highestCostKeyAmount > 0 ? formatCost(highestCostKeyAmount, 6) : 'No cost data',
      icon: (
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#f43f5e" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
        </svg>
      ),
      alert: false,
    },
  ]

  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
      {cards.map((card) => (
        <KPICard key={card.label} {...card} />
      ))}
    </div>
  )
}
