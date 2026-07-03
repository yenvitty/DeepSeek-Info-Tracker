import React, { useMemo } from 'react'
import { useSearchParams } from 'react-router-dom'
import { Routes, Route } from 'react-router-dom'
import { useStore } from '@/store/useStore'
import { loadLatestUpload } from '@/db/db'
import {
  aggregateByApiKey,
  getDailyCostStats,
  getDailyTokenStats,
  getTokenDistribution,
} from '@/utils/costCalculator'
import DailyTokensChart from '@/components/charts/DailyTokensChart'
import CostTrendChart from '@/components/charts/CostTrendChart'
import TokenDistributionChart from '@/components/charts/TokenDistributionChart'
import TopKeysChart from '@/components/charts/TopKeysChart'

function FullScreenChart() {
  const [params] = useSearchParams()
  const chartType = params.get('chart') || 'cost-trend'
  const { amountData, costData, settings, setData } = useStore()

  // Restore data from DB if not in memory
  React.useEffect(() => {
    if (amountData.length === 0) {
      loadLatestUpload().then((result) => {
        if (result) setData(result.amountData, result.costData, result.upload.id)
      })
    }
  }, [])

  const keyStats = useMemo(() => aggregateByApiKey(amountData, settings.pricing), [amountData, settings.pricing])
  const dailyCost = useMemo(() => getDailyCostStats(costData), [costData])
  const dailyTokens = useMemo(() => getDailyTokenStats(amountData), [amountData])
  const tokenDist = useMemo(() => getTokenDistribution(amountData), [amountData])

  const chartMap = {
    'cost-trend': (
      <CostTrendChart data={dailyCost} height={window.innerHeight - 160} alertThreshold={settings.alertDailyCost} fullScreen />
    ),
    'daily-tokens': (
      <DailyTokensChart data={dailyTokens} height={window.innerHeight - 160} fullScreen />
    ),
    'token-distribution': (
      <TokenDistributionChart data={tokenDist} height={window.innerHeight - 200} fullScreen />
    ),
    'top-keys': (
      <TopKeysChart data={keyStats} height={window.innerHeight - 160} fullScreen />
    ),
  }

  const TITLE_MAP = {
    'cost-trend': 'Daily Cost Trend',
    'daily-tokens': 'Daily Token Usage',
    'token-distribution': 'Token Distribution',
    'top-keys': 'Top API Keys by Cost',
  }

  return (
    <div className="min-h-screen bg-bg-base flex flex-col">
      {/* Header */}
      <div className="flex items-center justify-between px-6 py-4 border-b border-bg-border bg-bg-card">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-accent/10 border border-accent/20 flex items-center justify-center">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#6366f1" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <polyline points="22 12 18 12 15 21 9 3 6 12 2 12" />
            </svg>
          </div>
          <div>
            <div className="font-semibold text-text-primary text-sm">{TITLE_MAP[chartType] || 'Chart'}</div>
            <div className="text-xs text-text-muted">DeepSeek Info Tracker</div>
          </div>
        </div>
        <button onClick={() => window.close()} className="btn-ghost text-xs py-1.5">
          Close
        </button>
      </div>

      {/* Chart */}
      <div className="flex-1 p-6">
        {chartMap[chartType] || (
          <div className="flex items-center justify-center h-64 text-text-muted">
            Unknown chart type: {chartType}
          </div>
        )}
      </div>
    </div>
  )
}

export default function ChartApp() {
  return (
    <Routes>
      <Route path="/chart" element={<FullScreenChart />} />
      <Route path="*" element={<FullScreenChart />} />
    </Routes>
  )
}
