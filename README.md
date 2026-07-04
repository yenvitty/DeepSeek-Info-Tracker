# DeepSeek Info Tracker

A multi-page React web app packaged as a Chrome Extension (Manifest V3) for analyzing your DeepSeek API usage — with interactive charts, per-key cost breakdowns, and pricing simulations. All processing happens **100% locally** in your browser.

The core app runs as standalone HTML pages (dashboard, chart) or as a Chrome Extension popup. A separate marketing website is included in the `website/` directory.

---

## Features

| Feature | Description |
|---|---|
| **ZIP Upload** | Drag & drop your monthly DeepSeek usage export |
| **KPI Dashboard** | Total cost, tokens, requests, avg cost/day, top key |
| **4 Interactive Charts** | Cost trend, token stacked area, donut, top-keys bar |
| **API Key Table** | Expand rows, pin keys, masked keys, sparklines |
| **Daily Breakdown** | Per-key daily usage when date data is available |
| **Pricing Settings** | Edit per-token prices → live dashboard recalculation |
| **What-if Analysis** | Change pricing → instant cost comparison |
| **Export** | CSV, JSON, PNG chart, HTML report snapshot |
| **Alerts** | Set daily/monthly cost thresholds with visual warnings |
| **Full-screen Charts** | Open any chart in a dedicated tab |
| **IndexedDB Storage** | Data persists across sessions via Dexie |
| **Privacy** | Zero external requests — everything is local |

---

## Input Data Format

Place these CSVs inside a `.zip` file (filename must start with `amount` or `cost`):

### `amount-YYYY-M.csv`
```
api_key_name,api_key,type,price,amount
my-key,sk-****1234,output_tokens,0.00000042,150000
my-key,sk-****1234,input_cache_hit_tokens,0.000000028,500000
my-key,sk-****1234,input_cache_miss_tokens,0.00000028,200000
my-key,sk-****1234,request_count,0,1000
```

### `cost-YYYY-M.csv`
```
user_id,utc_date,model,wallet_type,cost,currency
user123,2024-01-01,deepseek-chat,token,0.05,USD
user123,2024-01-02,deepseek-coder,token,0.03,USD
```

---

## Tech Stack

- **React 18** + **Vite 5**
- **Tailwind CSS** (dark mode, custom design tokens)
- **Recharts** (interactive charts)
- **PapaParse** (streaming CSV parsing)
- **JSZip** (ZIP extraction)
- **Dexie** (IndexedDB — persistent data)
- **Zustand** (state management with localStorage/chrome.storage persistence)

---

## Setup & Build

### Prerequisites
- Node.js 18+
- npm or pnpm

### Install dependencies
```bash
npm install
```

### Generate icons (optional — proper PNG icons)
```bash
npm install canvas   # Install canvas package first
npm run icons
```

### Development (web preview)
```bash
npm run dev
# Open http://localhost:5173/dashboard.html
```

### Build for Chrome Extension
```bash
npm run build
```

This creates a `dist/` folder with three standalone HTML pages (`popup.html`, `dashboard.html`, `chart.html`) ready to load in Chrome as an unpacked extension.

---

## Running as a Web App

The app works as a standalone web app without the extension. Simply serve the `dist/` folder (or use `npm run dev`) and open:

- **Dashboard**: `http://localhost:5173/dashboard.html`
- **Full-screen Chart**: `http://localhost:5173/chart.html`
- **Popup**: `http://localhost:5173/popup.html`

---

## Loading the Extension in Chrome

1. Run `npm run build`
2. Open Chrome → `chrome://extensions`
3. Enable **Developer mode** (top right toggle)
4. Click **Load unpacked**
5. Select the `dist/` folder
6. Click the puzzle piece icon → pin **DeepSeek Info Tracker**
7. Click the extension icon → **Open Dashboard**

---

## Default Pricing

| Token Type | Default Price | Per 1M tokens |
|---|---|---|
| Output Tokens | $4.2e-7 / token | $0.42 |
| Input Cache Hit | $2.8e-8 / token | $0.028 |
| Input Cache Miss | $2.8e-7 / token | $0.28 |

Prices are editable in **Settings → Token Pricing**.

---

## Cost Calculation

```
cost = amount × price_per_token

# Priority:
1. Use price from CSV row (if available & non-zero)
2. Fall back to settings-defined price
3. request_count rows always cost $0
```

---

## Project Structure

```
project/
├── public/
│   ├── manifest.json          # Chrome Extension MV3 manifest
│   └── icons/                 # Extension icons (16, 48, 128px)
├── src/
│   ├── popup/main.jsx         # Extension popup entry point
│   ├── dashboard/main.jsx     # Main dashboard entry point
│   ├── chart/main.jsx         # Full-screen chart entry point
│   ├── App.jsx                # Dashboard router + data restore
│   ├── ChartApp.jsx           # Full-screen chart viewer
│   ├── store/useStore.js      # Zustand state (settings persisted)
│   ├── db/db.js               # Dexie IndexedDB layer
│   ├── utils/
│   │   ├── parseZip.js        # ZIP + CSV parsing
│   │   ├── costCalculator.js  # All cost math & aggregation
│   │   ├── exportUtils.js     # CSV/JSON/PNG/HTML export
│   │   └── formatters.js      # Display formatting helpers
│   ├── pages/
│   │   ├── Upload.jsx         # Upload page
│   │   ├── Dashboard.jsx      # Main dashboard
│   │   └── Settings.jsx       # Settings page
│   └── components/
│       ├── Layout.jsx          # Sidebar + nav
│       ├── KPICards.jsx        # 5 top KPI cards
│       ├── Filters.jsx         # Date/key/model filters
│       ├── APIKeyTable.jsx     # Expandable API key table
│       ├── UploadZone.jsx      # Drag & drop uploader
│       └── charts/
│           ├── ChartCard.jsx          # Chart wrapper (export btn, full-screen btn)
│           ├── CostTrendChart.jsx     # Daily cost line chart
│           ├── DailyTokensChart.jsx   # Stacked area (hit/miss/output)
│           ├── TokenDistributionChart.jsx # Donut chart
│           └── TopKeysChart.jsx       # Horizontal bar (top 8 keys)
├── website/                    # Marketing/description website (standalone React app)
├── popup.html                 # Popup HTML entry
├── dashboard.html             # Dashboard HTML entry
├── chart.html                 # Full-screen chart HTML entry
├── vite.config.js
├── tailwind.config.js
└── package.json
```

---

## Privacy & Security

- **API keys** are masked by default (shows last 4 chars)
- **Reveal** requires explicit confirmation dialog
- **Zero network requests** — all parsing and storage is local
- **IndexedDB** is scoped to the app's origin
- **chrome.storage.local** used for settings persistence in extension mode, **localStorage** as fallback in web mode

---

## Permissions

The extension requests only:
- `storage` — for chrome.storage.local (settings)
- `tabs` — for opening the dashboard in a new tab

No host permissions, no remote code execution.
