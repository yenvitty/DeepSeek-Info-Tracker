import React, { useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import { useStore } from '@/store/useStore'
import {
  aggregateByApiKey,
  getDailyCostStats,
  getDailyTokenStats,
  getTokenDistribution,
  getKPIs,
  filterAmountData,
  filterCostData,
} from '@/utils/costCalculator'
import { exportCSV, exportJSON, generateHTMLReport } from '@/utils/exportUtils'
import KPICards from '@/components/KPICards'
import Filters from '@/components/Filters'
import APIKeyTable from '@/components/APIKeyTable'
import DailyTokensChart from '@/components/charts/DailyTokensChart'
import CostTrendChart from '@/components/charts/CostTrendChart'
import TokenDistributionChart from '@/components/charts/TokenDistributionChart'
import TopKeysChart from '@/components/charts/TopKeysChart'

export default function Dashboard() {
  const navigate = useNavigate()
  const { amountData, costData, filters, settings } = useStore()

  const hasData = amountData.length > 0 || costData.length > 0

  // Apply filters
  const filteredAmount = useMemo(() => filterAmountData(amountData, filters), [amountData, filters])
  const filteredCost = useMemo(() => filterCostData(costData, filters), [costData, filters])

  // Compute derived data
  const keyStats = useMemo(() => aggregateByApiKey(filteredAmount, settings.pricing), [filteredAmount, settings.pricing])
  const dailyCost = useMemo(() => getDailyCostStats(filteredCost), [filteredCost])
  const dailyTokens = useMemo(() => getDailyTokenStats(filteredAmount), [filteredAmount])
  const tokenDist = useMemo(() => getTokenDistribution(filteredAmount), [filteredAmount])
  const kpis = useMemo(() => getKPIs(filteredAmount, filteredCost, settings.pricing), [filteredAmount, filteredCost, settings.pricing])

  const hasDailyTokenData = dailyTokens.length > 0
  const hasDailyCostData = dailyCost.length > 0

  if (!hasData) {
    return (
      <div className="flex flex-col items-center justify-center h-full min-h-screen gap-6 p-8">
        <div className="w-20 h-20 rounded-3xl bg-accent/10 border border-accent/20 flex items-center justify-center">
          <svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="#6366f1" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
            <polyline points="22 12 18 12 15 21 9 3 6 12 2 12" />
          </svg>
        </div>
        <div className="text-center max-w-sm">
          <h2 className="text-xl font-bold text-text-primary mb-2">No Data Yet</h2>
          <p className="text-text-secondary text-sm leading-relaxed">
            Upload your DeepSeek monthly usage ZIP to see your API usage analytics, token breakdowns, and cost insights.
          </p>
        </div>
        <button onClick={() => navigate('/app/upload')} className="btn-primary">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
            <polyline points="17 8 12 3 7 8" />
            <line x1="12" y1="3" x2="12" y2="15" />
          </svg>
          Upload Data
        </button>
      </div>
    )
  }

  return (
    <div className="p-6 flex flex-col gap-6 animate-fade-in">
      {/* Header */}
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <div>
          <h1 className="text-xl font-bold text-text-primary">Dashboard</h1>
          <p className="text-text-muted text-xs mt-0.5">
            {filteredAmount.length.toLocaleString()} amount rows · {filteredCost.length.toLocaleString()} cost rows
          </p>
        </div>
        <div className="flex gap-2 flex-wrap">
          <button
            onClick={() => exportCSV(keyStats.map(k => ({
              name: k.name, output: k.output_tokens, cacheHit: k.input_cache_hit_tokens,
              cacheMiss: k.input_cache_miss_tokens, requests: k.request_count,
              cost: k.calculatedCost, costPer1K: k.costPer1KTokens,
            })), 'deepseek-keys.csv')}
            className="btn-secondary text-xs"
          >
            Export CSV
          </button>
          <button
            onClick={() => exportJSON({ kpis, keyStats, dailyCost }, 'deepseek-report.json')}
            className="btn-secondary text-xs"
          >
            Export JSON
          </button>
          <button
            onClick={() => generateHTMLReport(kpis, keyStats, dailyCost)}
            className="btn-primary text-xs"
          >
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
              <polyline points="14 2 14 8 20 8" />
            </svg>
            HTML Report
          </button>
        </div>
      </div>

      {/* KPI Cards */}
      <KPICards kpis={kpis} />

      {/* Filters */}
      <Filters costData={costData} amountData={amountData} />

      {/* Alerts */}
      {settings.alertDailyCost && dailyCost.some((d) => d.totalCost > settings.alertDailyCost) && (
        <div className="card border-status-error/30 p-4 flex items-center gap-3 bg-status-error/5">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#ef4444" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z" />
            <line x1="12" y1="9" x2="12" y2="13" />
            <line x1="12" y1="17" x2="12.01" y2="17" />
          </svg>
          <div>
            <div className="text-sm font-semibold text-status-error">Daily Cost Alert</div>
            <div className="text-xs text-text-secondary">
              Some days exceeded your threshold of ${settings.alertDailyCost}
            </div>
          </div>
        </div>
      )}

      {/* Charts grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Daily Cost Trend */}
        <CostTrendChart
          data={dailyCost}
          alertThreshold={settings.alertDailyCost}
          height={260}
        />

        {/* Token Distribution */}
        <TokenDistributionChart data={tokenDist} height={260} />

        {/* Daily Tokens */}
        {hasDailyTokenData ? (
          <DailyTokensChart data={dailyTokens} height={260} />
        ) : (
          <div className="card p-5 flex flex-col gap-2">
            <h3 className="text-sm font-semibold text-text-primary">Daily Token Usage</h3>
            <div className="flex items-center justify-center h-48 flex-col gap-3 text-center">
              <div className="text-text-muted text-sm">Date column not found in amount CSV</div>
              <div className="text-text-muted text-xs">The amount CSV needs a date column for daily token charts</div>
            </div>
          </div>
        )}

        {/* Top Keys by Cost */}
        <TopKeysChart data={keyStats} height={260} />
      </div>

      {/* API Key Table */}
      <APIKeyTable keyStats={keyStats} amountData={filteredAmount} />
    </div>
  )
}
