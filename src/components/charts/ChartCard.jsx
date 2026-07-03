import React, { useRef } from 'react'
import { exportChartPNG, exportChartSVG } from '@/utils/exportUtils'

export default function ChartCard({ title, subtitle, chartType, children, className = '', actions }) {
  const containerRef = useRef(null)

  const openFullScreen = () => {
    const params = new URLSearchParams({ chart: chartType || title })
    const url = chrome?.runtime
      ? chrome.runtime.getURL(`chart.html#/chart?${params}`)
      : `/chart.html#/chart?${params}`
    window.open(url, '_blank')
  }

  return (
    <div className={`card p-5 flex flex-col gap-4 ${className}`}>
      {/* Header */}
      <div className="flex items-start justify-between gap-2">
        <div>
          <h3 className="text-sm font-semibold text-text-primary">{title}</h3>
          {subtitle && <p className="text-xs text-text-muted mt-0.5">{subtitle}</p>}
        </div>

        <div className="flex items-center gap-1 shrink-0">
          {actions}

          {/* Export PNG */}
          <button
            title="Export as PNG"
            onClick={() => exportChartPNG(containerRef, `${title}.png`)}
            className="btn-ghost p-1.5 rounded-lg"
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <rect x="3" y="3" width="18" height="18" rx="2" ry="2" />
              <circle cx="8.5" cy="8.5" r="1.5" />
              <polyline points="21 15 16 10 5 21" />
            </svg>
          </button>

          {/* Open full screen */}
          <button
            title="Open in full screen"
            onClick={openFullScreen}
            className="btn-ghost p-1.5 rounded-lg"
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <polyline points="15 3 21 3 21 9" />
              <polyline points="9 21 3 21 3 15" />
              <line x1="21" y1="3" x2="14" y2="10" />
              <line x1="3" y1="21" x2="10" y2="14" />
            </svg>
          </button>
        </div>
      </div>

      {/* Chart */}
      <div ref={containerRef} className="w-full">
        {children}
      </div>
    </div>
  )
}
