import React, { useCallback, useState, useRef } from 'react'
import { formatBytes } from '@/utils/formatters'

export default function UploadZone({ onFile, disabled = false }) {
  const [dragOver, setDragOver] = useState(false)
  const [selectedFile, setSelectedFile] = useState(null)
  const inputRef = useRef(null)

  const handleFile = useCallback((file) => {
    if (!file) return
    const isZip = file.name.endsWith('.zip') || file.type === 'application/zip' || file.type === 'application/x-zip-compressed'
    const isCSV = file.name.endsWith('.csv') || file.type === 'text/csv'
    if (!isZip && !isCSV) {
      alert('Please upload a .zip or .csv file.')
      return
    }
    setSelectedFile(file)
  }, [])

  const onDrop = useCallback((e) => {
    e.preventDefault()
    setDragOver(false)
    const file = e.dataTransfer.files?.[0]
    if (file) handleFile(file)
  }, [handleFile])

  const onDragOver = (e) => { e.preventDefault(); setDragOver(true) }
  const onDragLeave = () => setDragOver(false)

  const onInputChange = (e) => {
    const file = e.target.files?.[0]
    if (file) handleFile(file)
  }

  const handleParse = () => {
    if (selectedFile && onFile) {
      onFile(selectedFile)
    }
  }

  const clearFile = () => {
    setSelectedFile(null)
    if (inputRef.current) inputRef.current.value = ''
  }

  return (
    <div className="flex flex-col gap-4">
      {/* Drop zone */}
      <div
        onClick={() => !disabled && inputRef.current?.click()}
        onDrop={onDrop}
        onDragOver={onDragOver}
        onDragLeave={onDragLeave}
        className={`
          relative border-2 border-dashed rounded-2xl p-12 flex flex-col items-center justify-center gap-4 cursor-pointer
          transition-all duration-200
          ${dragOver ? 'border-accent bg-accent/5 shadow-glow' : 'border-bg-border hover:border-accent/40 hover:bg-bg-elevated/50'}
          ${disabled ? 'opacity-50 cursor-not-allowed' : ''}
          ${selectedFile ? 'border-status-success/40 bg-status-success/5' : ''}
        `}
      >
        <input
          ref={inputRef}
          type="file"
          accept=".zip,.csv"
          className="hidden"
          onChange={onInputChange}
          disabled={disabled}
        />

        {selectedFile ? (
          <>
            <div className="w-16 h-16 rounded-2xl bg-status-success/10 border border-status-success/20 flex items-center justify-center">
              <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#10b981" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                <polyline points="14 2 14 8 20 8" />
                <polyline points="9 15 12 18 15 15" />
                <line x1="12" y1="12" x2="12" y2="18" />
              </svg>
            </div>
            <div className="text-center">
              <div className="font-semibold text-text-primary">{selectedFile.name}</div>
              <div className="text-sm text-text-muted mt-1">{formatBytes(selectedFile.size)}</div>
            </div>
          </>
        ) : (
          <>
            <div className={`w-16 h-16 rounded-2xl flex items-center justify-center transition-colors ${dragOver ? 'bg-accent/10 border border-accent/30' : 'bg-bg-elevated border border-bg-border'}`}>
              <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke={dragOver ? '#6366f1' : 'var(--text-muted)'} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                <polyline points="17 8 12 3 7 8" />
                <line x1="12" y1="3" x2="12" y2="15" />
              </svg>
            </div>
            <div className="text-center">
              <div className="font-semibold text-text-primary">
                {dragOver ? 'Drop it!' : 'Drop your ZIP file here'}
              </div>
              <div className="text-sm text-text-muted mt-1">
                or <span className="text-accent">click to browse</span>
              </div>
              <div className="text-xs text-text-muted mt-2">Supports .zip and .csv files</div>
            </div>
          </>
        )}
      </div>

      {/* File preview & actions */}
      {selectedFile && (
        <div className="card p-4 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-lg bg-accent/10 border border-accent/20 flex items-center justify-center shrink-0">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#6366f1" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                <polyline points="14 2 14 8 20 8" />
              </svg>
            </div>
            <div>
              <div className="text-sm font-medium text-text-primary truncate max-w-[240px]">{selectedFile.name}</div>
              <div className="text-xs text-text-muted">{formatBytes(selectedFile.size)}</div>
            </div>
          </div>
          <div className="flex gap-2 shrink-0">
            <button onClick={clearFile} className="btn-secondary text-xs py-1.5">
              Change
            </button>
            <button onClick={handleParse} disabled={disabled} className="btn-primary text-xs py-1.5">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <polygon points="5 3 19 12 5 21 5 3" />
              </svg>
              Parse
            </button>
          </div>
        </div>
      )}

      {/* Format guide */}
      <div className="card p-4 flex flex-col gap-3">
        <div className="section-title">Expected ZIP Structure</div>
        <div className="grid grid-cols-2 gap-3 text-xs">
          <div>
            <div className="font-mono text-accent mb-1.5">amount-YYYY-M.csv</div>
            {['api_key_name', 'api_key', 'type', 'price', 'amount'].map((col) => (
              <div key={col} className="text-text-muted py-0.5 border-b border-bg-border last:border-0">{col}</div>
            ))}
          </div>
          <div>
            <div className="font-mono text-accent mb-1.5">cost-YYYY-M.csv</div>
            {['user_id', 'utc_date', 'model', 'wallet_type', 'cost', 'currency'].map((col) => (
              <div key={col} className="text-text-muted py-0.5 border-b border-bg-border last:border-0">{col}</div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
