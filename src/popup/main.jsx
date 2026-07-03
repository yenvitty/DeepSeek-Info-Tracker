import React from 'react'
import ReactDOM from 'react-dom/client'
import '@/index.css'

function Popup() {
  const openDashboard = () => {
    if (typeof chrome !== 'undefined' && chrome?.tabs) {
      chrome.tabs.create({ url: chrome.runtime.getURL('dashboard.html') })
    } else {
      window.open('/dashboard.html', '_blank')
    }
  }

  return (
    <div className="w-72 bg-bg-base p-5 flex flex-col gap-4">
      {/* Header */}
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-xl bg-accent/10 border border-accent/20 flex items-center justify-center">
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#6366f1" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <polyline points="22 12 18 12 15 21 9 3 6 12 2 12" />
          </svg>
        </div>
        <div>
          <div className="font-semibold text-text-primary text-sm">DeepSeek Info Tracker</div>
          <div className="text-text-muted text-xs">API Usage Analytics</div>
        </div>
      </div>

      {/* Description */}
      <p className="text-text-secondary text-xs leading-relaxed">
        Upload your monthly DeepSeek usage ZIP to analyze token consumption, API key costs, and usage trends.
      </p>

      {/* Open Dashboard Button */}
      <button
        onClick={openDashboard}
        className="btn-primary w-full justify-center py-2.5 text-sm font-semibold"
      >
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <rect x="3" y="3" width="7" height="7" />
          <rect x="14" y="3" width="7" height="7" />
          <rect x="14" y="14" width="7" height="7" />
          <rect x="3" y="14" width="7" height="7" />
        </svg>
        Open Dashboard
      </button>

      {/* Feature list */}
      <div className="flex flex-col gap-1.5">
        {[
          'Per API key token & cost breakdown',
          'Daily cost & token trend charts',
          'Pricing simulation & what-if analysis',
          '100% local — no data leaves your device',
        ].map((f) => (
          <div key={f} className="flex items-start gap-2 text-xs text-text-secondary">
            <svg className="mt-0.5 shrink-0 text-status-success" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <polyline points="20 6 9 17 4 12" />
            </svg>
            {f}
          </div>
        ))}
      </div>

      {/* Footer */}
      <div className="pt-1 border-t border-bg-border text-center text-xs text-text-muted">
        v1.0.0 — All processing local
      </div>
    </div>
  )
}

ReactDOM.createRoot(document.getElementById('root')).render(<Popup />)
