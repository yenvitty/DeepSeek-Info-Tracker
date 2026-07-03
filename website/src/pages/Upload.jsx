import React, { useState, useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import { useStore } from '@/store/useStore'
import { parseZipFile } from '@/utils/parseZip'
import { saveUpload, listUploads, loadUpload, deleteUpload, clearAllData } from '@/db/db'
import UploadZone from '@/components/UploadZone'

function StatusBadge({ status }) {
  if (status === 'parsing') {
    return (
      <div className="flex items-center gap-2 text-accent text-sm">
        <svg className="animate-spin" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <path d="M21 12a9 9 0 1 1-6.219-8.56" />
        </svg>
        Parsing…
      </div>
    )
  }
  if (status === 'success') {
    return (
      <div className="flex items-center gap-2 text-status-success text-sm">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <polyline points="20 6 9 17 4 12" />
        </svg>
        Done!
      </div>
    )
  }
  if (status === 'error') {
    return (
      <div className="flex items-center gap-2 text-status-error text-sm">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="12" cy="12" r="10" /><line x1="15" y1="9" x2="9" y2="15" /><line x1="9" y1="9" x2="15" y2="15" />
        </svg>
        Parse error
      </div>
    )
  }
  return null
}

export default function Upload() {
  const navigate = useNavigate()
  const { setData, setUploadStatus, uploadStatus, clearData } = useStore()
  const [parsing, setParsing] = useState(false)
  const [progress, setProgress] = useState(null)
  const [pastUploads, setPastUploads] = useState(null)
  const [confirmClearAll, setConfirmClearAll] = useState(false)

  // Load past uploads list on mount
  React.useEffect(() => {
    listUploads().then(setPastUploads)
  }, [])

  const handleFile = useCallback(async (file) => {
    setParsing(true)
    setProgress({ filesFound: 0, filesProcessed: 0, rowsProcessed: 0 })
    setUploadStatus({ status: 'parsing', filename: file.name })

    try {
      const result = await parseZipFile(file, (p) => setProgress(p))
      const { amountData, costData, filesFound, rowsProcessed, errors } = result

      // Save to IndexedDB
      const uploadId = await saveUpload(file.name, amountData, costData)

      // Put in Zustand store (for immediate use)
      setData(amountData, costData, uploadId)
      setUploadStatus({
        status: 'success',
        filename: file.name,
        filesFound: filesFound.length,
        rowsProcessed,
        errors,
        uploadId,
      })

      // Refresh past uploads list
      listUploads().then(setPastUploads)

      // Auto-navigate if there's data
      if (amountData.length > 0 || costData.length > 0) {
        setTimeout(() => navigate('/app/dashboard'), 800)
      }
    } catch (err) {
      console.error(err)
      setUploadStatus({ status: 'error', filename: file.name, error: err.message })
    } finally {
      setParsing(false)
    }
  }, [navigate, setData, setUploadStatus])

  const loadPastUpload = async (uploadId) => {
    const result = await loadUpload(uploadId)
    if (result) {
      setData(result.amountData, result.costData, uploadId)
      navigate('/app/dashboard')
    }
  }

  const removePastUpload = async (uploadId, e) => {
    e.stopPropagation()
    await deleteUpload(uploadId)
    setPastUploads((prev) => prev.filter((u) => u.id !== uploadId))
  }

  const removeAllUploads = async (e) => {
    e.stopPropagation()
    if (!confirmClearAll) { setConfirmClearAll(true); return }
    await clearAllData()
    clearData()
    setPastUploads([])
    setConfirmClearAll(false)
  }

  return (
    <div className="p-8 max-w-3xl mx-auto">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-text-primary">Upload Usage Data</h1>
        <p className="text-text-secondary text-sm mt-1">
          Upload your DeepSeek monthly usage export ZIP to analyze API costs and token consumption.
        </p>
      </div>

      {/* Upload zone */}
      <UploadZone onFile={handleFile} disabled={parsing} />

      {/* Progress / Status */}
      {(parsing || uploadStatus) && (
        <div className="mt-6 card p-5 flex flex-col gap-3 animate-fade-in">
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium text-text-primary">
              {uploadStatus?.filename || 'Processing…'}
            </span>
            <StatusBadge status={parsing ? 'parsing' : uploadStatus?.status} />
          </div>

          {progress && (
            <div className="grid grid-cols-3 gap-4 text-sm">
              <div>
                <div className="text-text-muted text-xs mb-0.5">Files</div>
                <div className="font-mono text-text-primary">
                  {progress.filesProcessed} / {progress.filesFound}
                </div>
              </div>
              <div>
                <div className="text-text-muted text-xs mb-0.5">Rows</div>
                <div className="font-mono text-text-primary">{progress.rowsProcessed.toLocaleString()}</div>
              </div>
              <div>
                <div className="text-text-muted text-xs mb-0.5">Status</div>
                <div className="text-text-secondary">
                  {parsing ? 'Parsing…' : 'Complete'}
                </div>
              </div>
            </div>
          )}

          {/* Progress bar */}
          {parsing && progress?.filesFound > 0 && (
            <div className="h-1.5 bg-bg-border rounded-full overflow-hidden">
              <div
                className="h-full bg-accent rounded-full transition-all duration-300"
                style={{ width: `${(progress.filesProcessed / progress.filesFound) * 100}%` }}
              />
            </div>
          )}

          {/* Success details */}
          {uploadStatus?.status === 'success' && (
            <div className="flex flex-col gap-2">
              <div className="grid grid-cols-2 gap-3 text-xs">
                <div className="card-elevated p-3">
                  <div className="text-text-muted mb-1">Files found</div>
                  <div className="font-semibold text-text-primary">{uploadStatus.filesFound}</div>
                </div>
                <div className="card-elevated p-3">
                  <div className="text-text-muted mb-1">Rows processed</div>
                  <div className="font-semibold text-text-primary">{uploadStatus.rowsProcessed?.toLocaleString()}</div>
                </div>
              </div>
              {uploadStatus.errors?.length > 0 && (
                <div className="text-xs text-status-warning">
                  {uploadStatus.errors.length} warning{uploadStatus.errors.length !== 1 ? 's' : ''}:
                  {uploadStatus.errors.map((e, i) => (
                    <div key={i} className="text-text-muted mt-0.5 font-mono">{e}</div>
                  ))}
                </div>
              )}
              <button onClick={() => navigate('/app/dashboard')} className="btn-primary text-sm mt-1">
                View Dashboard →
              </button>
            </div>
          )}

          {uploadStatus?.status === 'error' && (
            <div className="text-xs text-status-error font-mono">{uploadStatus.error}</div>
          )}
        </div>
      )}

      {/* Past uploads */}
      {pastUploads && pastUploads.length > 0 && (
        <div className="mt-8">
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-sm font-semibold text-text-primary">Previous Uploads</h2>
            <div className="flex items-center gap-2">
              {confirmClearAll && (
                <button
                  onClick={() => setConfirmClearAll(false)}
                  className="btn-ghost text-xs py-1 px-2"
                >
                  Cancel
                </button>
              )}
              <button
                onClick={removeAllUploads}
                className={confirmClearAll ? 'btn-danger text-xs py-1 px-3' : 'btn-ghost text-xs py-1 px-2 text-status-error hover:bg-status-error/10'}
              >
                {confirmClearAll ? 'Confirm — delete all?' : 'Delete all'}
              </button>
            </div>
          </div>
          <div className="flex flex-col gap-2">
            {pastUploads.map((u) => (
              <button
                key={u.id}
                onClick={() => loadPastUpload(u.id)}
                className="card p-4 flex items-center justify-between gap-3 hover:border-accent/30 transition-colors text-left w-full"
              >
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-lg bg-accent/10 flex items-center justify-center">
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#6366f1" strokeWidth="2">
                      <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                      <polyline points="14 2 14 8 20 8" />
                    </svg>
                  </div>
                  <div>
                    <div className="text-sm font-medium text-text-primary">{u.filename}</div>
                    <div className="text-xs text-text-muted">
                      {new Date(u.uploadedAt).toLocaleString()} · {u.amountRowCount + u.costRowCount} rows
                    </div>
                  </div>
                </div>
                <button
                  onClick={(e) => removePastUpload(u.id, e)}
                  className="p-1.5 text-text-muted hover:text-status-error transition-colors rounded-md"
                  title="Delete"
                >
                  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <polyline points="3 6 5 6 21 6" />
                    <path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6" />
                    <path d="M10 11v6M14 11v6" />
                  </svg>
                </button>
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
