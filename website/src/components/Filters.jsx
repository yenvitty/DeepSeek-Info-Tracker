import React from 'react'
import { useStore } from '@/store/useStore'
import { getModels, getWalletTypes } from '@/utils/costCalculator'

export default function Filters({ costData = [], amountData = [] }) {
  const { filters, setFilters, clearFilters } = useStore()
  const models = getModels(costData)
  const walletTypes = getWalletTypes(costData)
  const apiKeyNames = [...new Set(amountData.map((r) => r.api_key_name).filter(Boolean))].sort()

  const hasFilters =
    filters.startDate ||
    filters.endDate ||
    filters.selectedKeys.length > 0 ||
    filters.selectedModels.length > 0 ||
    filters.selectedWalletTypes.length > 0 ||
    filters.searchQuery

  const toggleItem = (field, value) => {
    const current = filters[field] || []
    const next = current.includes(value) ? current.filter((v) => v !== value) : [...current, value]
    setFilters({ [field]: next })
  }

  return (
    <div className="card p-4 flex flex-col gap-4">
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-semibold text-text-primary">Filters</h3>
        {hasFilters && (
          <button onClick={clearFilters} className="btn-ghost text-xs py-1 px-2">
            Clear all
          </button>
        )}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        {/* Search */}
        <div className="flex flex-col gap-1">
          <label className="text-xs text-text-muted">Search API Key</label>
          <div className="relative">
            <svg className="absolute left-2.5 top-1/2 -translate-y-1/2 text-text-muted" width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="11" cy="11" r="8" /><line x1="21" y1="21" x2="16.65" y2="16.65" />
            </svg>
            <input
              type="text"
              className="input w-full pl-8 py-1.5 text-xs"
              placeholder="Key name or ID…"
              value={filters.searchQuery}
              onChange={(e) => setFilters({ searchQuery: e.target.value })}
            />
          </div>
        </div>

        {/* Date range */}
        <div className="flex flex-col gap-1">
          <label className="text-xs text-text-muted">Start Date</label>
          <input
            type="date"
            className="input w-full py-1.5 text-xs"
            value={filters.startDate}
            onChange={(e) => setFilters({ startDate: e.target.value })}
          />
        </div>
        <div className="flex flex-col gap-1">
          <label className="text-xs text-text-muted">End Date</label>
          <input
            type="date"
            className="input w-full py-1.5 text-xs"
            value={filters.endDate}
            onChange={(e) => setFilters({ endDate: e.target.value })}
          />
        </div>

        {/* Model filter */}
        {models.length > 0 && (
          <div className="flex flex-col gap-1">
            <label className="text-xs text-text-muted">Model</label>
            <div className="flex flex-wrap gap-1">
              {models.slice(0, 4).map((m) => (
                <button
                  key={m}
                  onClick={() => toggleItem('selectedModels', m)}
                  className={`text-xs px-2 py-0.5 rounded-md border transition-colors ${
                    filters.selectedModels.includes(m)
                      ? 'bg-accent/10 border-accent/30 text-accent'
                      : 'border-bg-border text-text-muted hover:border-accent/20 hover:text-text-secondary'
                  }`}
                >
                  {m}
                </button>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* API key chips */}
      {apiKeyNames.length > 0 && (
        <div className="flex flex-col gap-1">
          <label className="text-xs text-text-muted">API Keys ({apiKeyNames.length})</label>
          <div className="flex flex-wrap gap-1.5">
            {apiKeyNames.map((name) => (
              <button
                key={name}
                onClick={() => toggleItem('selectedKeys', name)}
                className={`text-xs px-2.5 py-1 rounded-lg border transition-colors ${
                  filters.selectedKeys.includes(name)
                    ? 'bg-accent/10 border-accent/30 text-accent'
                    : 'border-bg-border text-text-muted hover:border-accent/20 hover:text-text-secondary'
                }`}
              >
                {name}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Wallet type chips */}
      {walletTypes.length > 0 && (
        <div className="flex flex-col gap-1">
          <label className="text-xs text-text-muted">Wallet Type</label>
          <div className="flex gap-1.5 flex-wrap">
            {walletTypes.map((wt) => (
              <button
                key={wt}
                onClick={() => toggleItem('selectedWalletTypes', wt)}
                className={`text-xs px-2.5 py-1 rounded-lg border transition-colors ${
                  filters.selectedWalletTypes.includes(wt)
                    ? 'bg-accent/10 border-accent/30 text-accent'
                    : 'border-bg-border text-text-muted hover:border-accent/20 hover:text-text-secondary'
                }`}
              >
                {wt}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
