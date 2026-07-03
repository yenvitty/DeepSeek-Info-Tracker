import React from 'react'
import { Link } from 'react-router-dom'

const FEATURES = [
  {
    title: 'Cost Analytics',
    description: 'Track daily spend with interactive trend charts. Spot anomalies, compare periods, and break costs down by model.',
    color: '#6366f1',
    icon: (
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        <line x1="12" y1="1" x2="12" y2="23" />
        <path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6" />
      </svg>
    ),
  },
  {
    title: 'Token Breakdown',
    description: 'Visualize output, cache-hit, and cache-miss tokens across all API keys. Understand exactly where tokens are going.',
    color: '#10b981',
    icon: (
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        <polyline points="22 12 18 12 15 21 9 3 6 12 2 12" />
      </svg>
    ),
  },
  {
    title: 'API Key Insights',
    description: 'Compare all your API keys side-by-side. Pin top keys, see daily breakdowns, sort by cost or token count.',
    color: '#f59e0b',
    icon: (
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        <rect x="3" y="3" width="7" height="7" />
        <rect x="14" y="3" width="7" height="7" />
        <rect x="14" y="14" width="7" height="7" />
        <rect x="3" y="14" width="7" height="7" />
      </svg>
    ),
  },
  {
    title: 'Fully Private',
    description: 'All data is processed and stored in your browser\'s IndexedDB. Nothing is ever transmitted to a server.',
    color: '#06b6d4',
    icon: (
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
      </svg>
    ),
  },
]

export default function Landing() {
  return (
    <div className="min-h-screen bg-bg-base flex flex-col">
      {/* Nav */}
      <header className="border-b border-bg-border bg-bg-card/80 backdrop-blur-sm sticky top-0 z-10">
        <div className="max-w-5xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-xl bg-accent/10 border border-accent/20 flex items-center justify-center">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#6366f1" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <polyline points="22 12 18 12 15 21 9 3 6 12 2 12" />
              </svg>
            </div>
            <span className="font-bold text-text-primary text-sm">DeepSeek Info Tracker</span>
          </div>
          <div className="flex items-center gap-3">
            <Link to="/app/upload" className="btn-primary text-xs py-1.5 px-4">
              Launch App
            </Link>
          </div>
        </div>
      </header>

      {/* Hero */}
      <main className="flex-1">
        <section className="max-w-5xl mx-auto px-6 pt-20 pb-16 text-center">
          {/* Badge */}
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-accent/10 border border-accent/20 text-accent text-xs font-medium mb-8">
            <div className="w-1.5 h-1.5 rounded-full bg-accent animate-pulse" />
            Free · No Sign-Up Required · Runs in Your Browser
          </div>

          <h1 className="text-5xl font-bold text-text-primary leading-tight mb-6">
            Understand your{' '}
            <span className="text-accent">DeepSeek API</span>
            {' '}costs
          </h1>

          <p className="text-text-secondary text-lg leading-relaxed max-w-2xl mx-auto mb-10">
            Upload your monthly DeepSeek usage export ZIP and instantly get interactive charts,
            token breakdowns, cost trends, and per-key analytics — all processed locally in your browser.
          </p>

          <div className="flex items-center justify-center gap-4 flex-wrap">
            <Link to="/app/upload" className="btn-primary px-6 py-3 text-base">
              Launch App
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <line x1="5" y1="12" x2="19" y2="12" />
                <polyline points="12 5 19 12 12 19" />
              </svg>
            </Link>
          </div>
        </section>

        {/* Features */}
        <section className="max-w-5xl mx-auto px-6 pb-20">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {FEATURES.map((feature) => (
              <div
                key={feature.title}
                className="card p-6 flex flex-col gap-4 hover:border-accent/30 transition-colors duration-200"
              >
                <div
                  className="w-11 h-11 rounded-xl flex items-center justify-center shrink-0"
                  style={{ background: `${feature.color}18`, border: `1px solid ${feature.color}30`, color: feature.color }}
                >
                  {feature.icon}
                </div>
                <div>
                  <h3 className="font-semibold text-text-primary mb-1">{feature.title}</h3>
                  <p className="text-sm text-text-secondary leading-relaxed">{feature.description}</p>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* How it works */}
        <section className="border-t border-bg-border bg-bg-card/40">
          <div className="max-w-5xl mx-auto px-6 py-16">
            <h2 className="text-2xl font-bold text-text-primary text-center mb-10">How it works</h2>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-8">
              {[
                {
                  step: '01',
                  title: 'Export your usage',
                  description: 'Download your monthly usage ZIP from the DeepSeek API console.',
                },
                {
                  step: '02',
                  title: 'Upload the ZIP',
                  description: 'Drag and drop the file into the app. Parsing happens entirely in your browser.',
                },
                {
                  step: '03',
                  title: 'Explore your data',
                  description: 'Interactive charts, filters, cost breakdowns, and CSV/JSON exports — all ready instantly.',
                },
              ].map((item) => (
                <div key={item.step} className="flex flex-col gap-3">
                  <div className="text-4xl font-bold text-accent/20 font-mono">{item.step}</div>
                  <h3 className="font-semibold text-text-primary">{item.title}</h3>
                  <p className="text-sm text-text-secondary leading-relaxed">{item.description}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* CTA */}
        <section className="max-w-5xl mx-auto px-6 py-16 text-center">
          <h2 className="text-3xl font-bold text-text-primary mb-4">Ready to analyze your usage?</h2>
          <p className="text-text-secondary mb-8">No account needed. Your data never leaves your browser.</p>
          <Link to="/app/upload" className="btn-primary px-8 py-3 text-base">
            Get Started →
          </Link>
        </section>
      </main>

      {/* Footer */}
      <footer className="border-t border-bg-border py-6">
        <div className="max-w-5xl mx-auto px-6 flex items-center justify-between gap-4 flex-wrap">
          <div className="flex items-center gap-2 text-text-muted text-xs">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#6366f1" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <polyline points="22 12 18 12 15 21 9 3 6 12 2 12" />
            </svg>
            DeepSeek Info Tracker
          </div>
          <div className="text-text-muted text-xs">
            Data stays in your browser · No account required
          </div>
        </div>
      </footer>
    </div>
  )
}
