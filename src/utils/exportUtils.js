import Papa from 'papaparse'

/**
 * Download a Blob as a file
 */
function downloadBlob(blob, filename) {
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  document.body.appendChild(a)
  a.click()
  document.body.removeChild(a)
  URL.revokeObjectURL(url)
}

/**
 * Export data as CSV
 */
export function exportCSV(data, filename = 'export.csv') {
  const csv = Papa.unparse(data)
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' })
  downloadBlob(blob, filename)
}

/**
 * Export data as JSON
 */
export function exportJSON(data, filename = 'export.json') {
  const json = JSON.stringify(data, null, 2)
  const blob = new Blob([json], { type: 'application/json' })
  downloadBlob(blob, filename)
}

/**
 * Export a chart (SVG/PNG) by targeting a recharts container
 */
export async function exportChartPNG(containerRef, filename = 'chart.png') {
  if (!containerRef?.current) return

  const svg = containerRef.current.querySelector('svg')
  if (!svg) return

  const serializer = new XMLSerializer()
  const svgStr = serializer.serializeToString(svg)

  const canvas = document.createElement('canvas')
  const bbox = svg.getBoundingClientRect()
  canvas.width = bbox.width * 2
  canvas.height = bbox.height * 2
  canvas.style.width = bbox.width + 'px'
  canvas.style.height = bbox.height + 'px'

  const ctx = canvas.getContext('2d')
  ctx.scale(2, 2)
  ctx.fillStyle = '#13131e'
  ctx.fillRect(0, 0, bbox.width, bbox.height)

  const img = new Image()
  const svgBlob = new Blob([svgStr], { type: 'image/svg+xml;charset=utf-8' })
  const url = URL.createObjectURL(svgBlob)

  return new Promise((resolve) => {
    img.onload = () => {
      ctx.drawImage(img, 0, 0)
      URL.revokeObjectURL(url)
      canvas.toBlob((blob) => {
        if (blob) downloadBlob(blob, filename)
        resolve()
      }, 'image/png')
    }
    img.src = url
  })
}

/**
 * Export chart as SVG
 */
export function exportChartSVG(containerRef, filename = 'chart.svg') {
  if (!containerRef?.current) return
  const svg = containerRef.current.querySelector('svg')
  if (!svg) return

  const serializer = new XMLSerializer()
  const svgStr = serializer.serializeToString(svg)
  const blob = new Blob([svgStr], { type: 'image/svg+xml' })
  downloadBlob(blob, filename)
}

/**
 * Generate an HTML report snapshot
 */
export function generateHTMLReport(kpis, keyStats, dailyStats) {
  const html = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <title>DeepSeek Usage Report</title>
  <style>
    body { font-family: system-ui, sans-serif; background: #0d0d14; color: #e2e8f0; padding: 2rem; }
    h1 { color: #6366f1; margin-bottom: 0.5rem; }
    .subtitle { color: #94a3b8; font-size: 0.875rem; margin-bottom: 2rem; }
    .grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(180px, 1fr)); gap: 1rem; margin-bottom: 2rem; }
    .card { background: #13131e; border: 1px solid #252535; border-radius: 12px; padding: 1.25rem; }
    .card-label { font-size: 0.75rem; color: #64748b; text-transform: uppercase; letter-spacing: 0.05em; margin-bottom: 0.25rem; }
    .card-value { font-size: 1.5rem; font-weight: 600; color: #e2e8f0; }
    table { width: 100%; border-collapse: collapse; background: #13131e; border-radius: 12px; overflow: hidden; }
    th { background: #1a1a28; color: #94a3b8; font-size: 0.75rem; text-transform: uppercase; padding: 0.75rem 1rem; text-align: left; }
    td { padding: 0.75rem 1rem; border-bottom: 1px solid #252535; font-size: 0.875rem; color: #e2e8f0; }
    tr:last-child td { border-bottom: none; }
    .footer { margin-top: 2rem; font-size: 0.75rem; color: #64748b; text-align: center; }
  </style>
</head>
<body>
  <h1>DeepSeek API Usage Report</h1>
  <p class="subtitle">Generated on ${new Date().toLocaleString()}</p>

  <div class="grid">
    <div class="card">
      <div class="card-label">Total Cost</div>
      <div class="card-value">$${(kpis.totalCost || 0).toFixed(4)}</div>
    </div>
    <div class="card">
      <div class="card-label">Total Tokens</div>
      <div class="card-value">${Number(kpis.totalTokens || 0).toLocaleString()}</div>
    </div>
    <div class="card">
      <div class="card-label">Total Requests</div>
      <div class="card-value">${Number(kpis.totalRequests || 0).toLocaleString()}</div>
    </div>
    <div class="card">
      <div class="card-label">Avg Cost/Day</div>
      <div class="card-value">$${(kpis.avgCostPerDay || 0).toFixed(4)}</div>
    </div>
    <div class="card">
      <div class="card-label">API Keys</div>
      <div class="card-value">${kpis.apiKeyCount || 0}</div>
    </div>
  </div>

  <h2 style="color:#e2e8f0;margin-bottom:1rem;">API Key Breakdown</h2>
  <table>
    <thead>
      <tr>
        <th>API Key Name</th>
        <th>Output Tokens</th>
        <th>Cache Hit</th>
        <th>Cache Miss</th>
        <th>Requests</th>
        <th>Total Cost</th>
      </tr>
    </thead>
    <tbody>
      ${(keyStats || [])
        .map(
          (k) => `<tr>
        <td>${k.name}</td>
        <td>${Number(k.output_tokens || 0).toLocaleString()}</td>
        <td>${Number(k.input_cache_hit_tokens || 0).toLocaleString()}</td>
        <td>${Number(k.input_cache_miss_tokens || 0).toLocaleString()}</td>
        <td>${Number(k.request_count || 0).toLocaleString()}</td>
        <td>$${(k.calculatedCost || 0).toFixed(6)}</td>
      </tr>`
        )
        .join('')}
    </tbody>
  </table>

  <div class="footer">Generated by DeepSeek Info Tracker Chrome Extension</div>
</body>
</html>`

  const blob = new Blob([html], { type: 'text/html' })
  downloadBlob(blob, `deepseek-report-${new Date().toISOString().slice(0, 10)}.html`)
}
