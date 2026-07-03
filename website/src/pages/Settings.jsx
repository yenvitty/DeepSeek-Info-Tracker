import React, { useState } from 'react'
import { useStore } from '@/store/useStore'
import { DEFAULT_PRICING } from '@/utils/costCalculator'
import { clearAllData } from '@/db/db'

// Helper: per-million display ↔ per-token conversion
const perMillionToPerToken = (v) => parseFloat(v) / 1_000_000
const perTokenToPerMillion = (v) => (parseFloat(v) * 1_000_000).toFixed(6)

function PricingRow({ label, description, field, value, onChange }) {
  const [localVal, setLocalVal] = useState(perTokenToPerMillion(value))
  const [error, setError] = useState('')

  const handleBlur = () => {
    const n = parseFloat(localVal)
    if (isNaN(n) || n < 0) {
      setError('Invalid price')
      return
    }
    setError('')
    onChange(field, perMillionToPerToken(n))
  }

  return (
    <div className="flex items-center gap-4 py-3 border-b border-bg-border last:border-0">
      <div className="flex-1">
        <div className="text-sm font-medium text-text-primary">{label}</div>
        <div className="text-xs text-text-muted mt-0.5">{description}</div>
      </div>
      <div className="flex items-center gap-2">
        <div className="text-xs text-text-muted">$/1M tokens</div>
        <input
          type="number"
          step="0.0001"
          min="0"
          value={localVal}
          onChange={(e) => setLocalVal(e.target.value)}
          onBlur={handleBlur}
          className={`input w-28 text-right font-mono text-sm py-1.5 ${error ? 'border-status-error' : ''}`}
        />
      </div>
    </div>
  )
}

export default function Settings() {
  const { settings, updateSettings, updatePricing, resetPricing, clearData } = useStore()
  const [clearConfirm, setClearConfirm] = useState(false)
  const [saved, setSaved] = useState(false)

  const handlePricingChange = (field, value) => {
    updatePricing({ [field]: value })
    setSaved(false)
  }

  const handleSave = () => {
    setSaved(true)
    setTimeout(() => setSaved(false), 2000)
  }

  const handleClearAll = async () => {
    if (!clearConfirm) { setClearConfirm(true); return }
    await clearAllData()
    clearData()
    setClearConfirm(false)
  }

  const PRICING_ROWS = [
    {
      field: 'output_tokens',
      label: 'Output Tokens',
      description: 'Generated tokens from the model',
      default: DEFAULT_PRICING.output_tokens,
    },
    {
      field: 'input_cache_hit_tokens',
      label: 'Input — Cache Hit',
      description: 'Tokens served from KV cache',
      default: DEFAULT_PRICING.input_cache_hit_tokens,
    },
    {
      field: 'input_cache_miss_tokens',
      label: 'Input — Cache Miss',
      description: 'Tokens that missed the cache',
      default: DEFAULT_PRICING.input_cache_miss_tokens,
    },
  ]

  return (
    <div className="p-8 max-w-2xl mx-auto flex flex-col gap-8">
      <div>
        <h1 className="text-2xl font-bold text-text-primary">Settings</h1>
        <p className="text-text-secondary text-sm mt-1">Configure pricing, display preferences, and alerts.</p>
      </div>

      {/* ── Pricing ──────────────────────────────── */}
      <section className="card p-5 flex flex-col gap-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-base font-semibold text-text-primary">Token Pricing</h2>
            <p className="text-xs text-text-muted mt-0.5">Used to calculate costs from token counts. Enter price per 1M tokens.</p>
          </div>
          <button onClick={resetPricing} className="btn-secondary text-xs py-1.5">
            Reset to default
          </button>
        </div>

        <div>
          {PRICING_ROWS.map((row) => (
            <PricingRow
              key={row.field}
              label={row.label}
              description={row.description}
              field={row.field}
              value={settings.pricing[row.field] ?? row.default}
              onChange={handlePricingChange}
            />
          ))}
        </div>

        {/* Current values display */}
        <div className="bg-bg-elevated rounded-xl p-4 border border-bg-border">
          <div className="section-title mb-3">Effective Prices (internal)</div>
          <div className="grid grid-cols-3 gap-3 text-xs font-mono">
            {PRICING_ROWS.map((row) => (
              <div key={row.field} className="card-elevated p-2.5">
                <div className="text-text-muted mb-1 text-xs truncate">{row.label}</div>
                <div className="text-accent">{(settings.pricing[row.field] ?? row.default).toExponential(3)}</div>
              </div>
            ))}
          </div>
        </div>

        {/* What-if notice */}
        <div className="flex items-start gap-2 text-xs text-text-secondary">
          <svg className="mt-0.5 shrink-0 text-accent" width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <circle cx="12" cy="12" r="10" /><line x1="12" y1="8" x2="12" y2="12" /><line x1="12" y1="16" x2="12.01" y2="16" />
          </svg>
          Changing prices recalculates all costs on the Dashboard instantly. Original CSV costs are preserved for comparison.
        </div>
      </section>

      {/* ── Appearance ───────────────────────────── */}
      <section className="card p-5 flex flex-col gap-4">
        <div>
          <h2 className="text-base font-semibold text-text-primary">Appearance</h2>
          <p className="text-xs text-text-muted mt-0.5">Choose your preferred color scheme.</p>
        </div>

        <div className="grid grid-cols-2 gap-3">
          {/* Dark mode option */}
          <button
            onClick={() => updateSettings({ theme: 'dark' })}
            className={`relative flex flex-col gap-3 p-4 rounded-xl border-2 text-left transition-all duration-150 ${
              settings.theme !== 'light'
                ? 'border-accent bg-accent/5'
                : 'border-bg-border bg-bg-elevated hover:border-accent/40 hover:bg-bg-hover'
            }`}
          >
            {/* Dark preview */}
            <div className="rounded-lg overflow-hidden border border-white/5 bg-[#0d0d14] p-2 flex flex-col gap-1.5">
              <div className="flex items-center gap-1.5">
                <div className="w-4 h-4 rounded bg-[#13131e] border border-[#252535]" />
                <div className="flex-1 h-1.5 rounded-full bg-[#252535]" />
                <div className="w-6 h-1.5 rounded-full bg-[#6366f1]/50" />
              </div>
              <div className="h-px bg-[#252535]" />
              <div className="flex gap-1.5">
                <div className="flex-1 h-6 rounded bg-[#13131e] border border-[#252535]" />
                <div className="flex-1 h-6 rounded bg-[#13131e] border border-[#252535]" />
              </div>
              <div className="h-8 rounded bg-[#1a1a28] border border-[#252535]" />
            </div>
            <div className="flex items-center justify-between">
              <div>
                <div className="text-sm font-medium text-text-primary">Dark</div>
                <div className="text-xs text-text-muted">Easy on the eyes</div>
              </div>
              {settings.theme !== 'light' && (
                <span className="w-4 h-4 rounded-full bg-accent flex items-center justify-center shrink-0">
                  <svg width="8" height="8" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                    <polyline points="20 6 9 17 4 12" />
                  </svg>
                </span>
              )}
            </div>
          </button>

          {/* Light mode option */}
          <button
            onClick={() => updateSettings({ theme: 'light' })}
            className={`relative flex flex-col gap-3 p-4 rounded-xl border-2 text-left transition-all duration-150 ${
              settings.theme === 'light'
                ? 'border-accent bg-accent/5'
                : 'border-bg-border bg-bg-elevated hover:border-accent/40 hover:bg-bg-hover'
            }`}
          >
            {/* Light preview */}
            <div className="rounded-lg overflow-hidden border border-black/5 bg-[#f4f6fb] p-2 flex flex-col gap-1.5">
              <div className="flex items-center gap-1.5">
                <div className="w-4 h-4 rounded bg-white border border-[#dce0ee]" />
                <div className="flex-1 h-1.5 rounded-full bg-[#dce0ee]" />
                <div className="w-6 h-1.5 rounded-full bg-[#6366f1]/60" />
              </div>
              <div className="h-px bg-[#dce0ee]" />
              <div className="flex gap-1.5">
                <div className="flex-1 h-6 rounded bg-white border border-[#dce0ee]" />
                <div className="flex-1 h-6 rounded bg-white border border-[#dce0ee]" />
              </div>
              <div className="h-8 rounded bg-[#eef1f8] border border-[#dce0ee]" />
            </div>
            <div className="flex items-center justify-between">
              <div>
                <div className="text-sm font-medium text-text-primary">Light</div>
                <div className="text-xs text-text-muted">Bright and clean</div>
              </div>
              {settings.theme === 'light' && (
                <span className="w-4 h-4 rounded-full bg-accent flex items-center justify-center shrink-0">
                  <svg width="8" height="8" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                    <polyline points="20 6 9 17 4 12" />
                  </svg>
                </span>
              )}
            </div>
          </button>
        </div>
      </section>

      {/* ── Display ──────────────────────────────── */}
      <section className="card p-5 flex flex-col gap-4">
        <h2 className="text-base font-semibold text-text-primary">Display</h2>

        <Toggle
          label="Mask API Keys"
          description="Hide full API key strings (show last 4 chars). Reveal with confirmation."
          checked={settings.maskKeys}
          onChange={(v) => updateSettings({ maskKeys: v })}
        />
        <Toggle
          label="Show Original CSV Cost"
          description="Show the cost column from the uploaded CSV alongside recalculated cost."
          checked={settings.showOriginalCost}
          onChange={(v) => updateSettings({ showOriginalCost: v })}
        />
      </section>

      {/* ── Alerts ──────────────────────────────── */}
      <section className="card p-5 flex flex-col gap-4">
        <h2 className="text-base font-semibold text-text-primary">Alert Thresholds</h2>
        <p className="text-xs text-text-muted">Highlight days/periods that exceed these cost limits.</p>

        <div className="grid grid-cols-2 gap-4">
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-medium text-text-secondary">Daily Cost Alert ($)</label>
            <input
              type="number"
              min="0"
              step="0.01"
              placeholder="e.g. 1.00"
              value={settings.alertDailyCost ?? ''}
              onChange={(e) => updateSettings({ alertDailyCost: e.target.value ? parseFloat(e.target.value) : null })}
              className="input text-sm font-mono"
            />
          </div>
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-medium text-text-secondary">Monthly Cost Alert ($)</label>
            <input
              type="number"
              min="0"
              step="0.01"
              placeholder="e.g. 30.00"
              value={settings.alertMonthlyCost ?? ''}
              onChange={(e) => updateSettings({ alertMonthlyCost: e.target.value ? parseFloat(e.target.value) : null })}
              className="input text-sm font-mono"
            />
          </div>
        </div>
      </section>

      {/* ── Privacy & Security ─────────────────── */}
      <section className="card p-5 flex flex-col gap-4">
        <h2 className="text-base font-semibold text-text-primary">Privacy & Security</h2>

        <div className="flex items-start gap-2 text-xs text-text-secondary p-3 bg-status-success/5 border border-status-success/20 rounded-xl">
          <svg className="mt-0.5 shrink-0 text-status-success" width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
          </svg>
          All data is processed and stored locally in your browser. Nothing is transmitted externally.
        </div>

        <div className="border-t border-bg-border pt-4">
          <div className="text-sm font-medium text-text-primary mb-1">Clear All Data</div>
          <div className="text-xs text-text-muted mb-3">
            Removes all uploaded data from IndexedDB and resets the dashboard.
          </div>
          <button
            onClick={handleClearAll}
            className={clearConfirm ? 'btn-danger' : 'btn-secondary text-sm'}
          >
            {clearConfirm ? 'Confirm — delete everything?' : 'Clear all data'}
          </button>
          {clearConfirm && (
            <button onClick={() => setClearConfirm(false)} className="btn-ghost text-sm ml-2">
              Cancel
            </button>
          )}
        </div>
      </section>

      {/* Save button */}
      <div className="flex justify-end">
        <button onClick={handleSave} className="btn-primary">
          {saved ? (
            <>
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <polyline points="20 6 9 17 4 12" />
              </svg>
              Saved!
            </>
          ) : (
            'Save Settings'
          )}
        </button>
      </div>
    </div>
  )
}

function Toggle({ label, description, checked, onChange }) {
  return (
    <div className="flex items-center justify-between gap-4">
      <div>
        <div className="text-sm text-text-primary">{label}</div>
        <div className="text-xs text-text-muted mt-0.5">{description}</div>
      </div>
      <button
        onClick={() => onChange(!checked)}
        className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors duration-200 ${checked ? 'bg-accent' : 'bg-bg-border'}`}
      >
        <span
          className={`inline-block h-4 w-4 transform rounded-full bg-white shadow transition-transform duration-200 ${checked ? 'translate-x-6' : 'translate-x-1'}`}
        />
      </button>
    </div>
  )
}
