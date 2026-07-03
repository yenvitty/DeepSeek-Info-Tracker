import React, { useEffect } from 'react'
import { Routes, Route, Navigate, useNavigate } from 'react-router-dom'
import { useStore } from '@/store/useStore'
import { loadLatestUpload } from '@/db/db'
import Layout from '@/components/Layout'
import Upload from '@/pages/Upload'
import Dashboard from '@/pages/Dashboard'
import Settings from '@/pages/Settings'

export default function App() {
  const { setData, amountData, currentUploadId } = useStore()
  const navigate = useNavigate()

  // On mount: if no data in memory but there's a saved upload, restore it
  useEffect(() => {
    if (amountData.length === 0) {
      loadLatestUpload().then((result) => {
        if (result) {
          setData(result.amountData, result.costData, result.upload.id)
        }
      })
    }
  }, []) // eslint-disable-line

  return (
    <Layout>
      <Routes>
        <Route path="/" element={<Navigate to="/dashboard" replace />} />
        <Route path="/upload" element={<Upload />} />
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/settings" element={<Settings />} />
      </Routes>
    </Layout>
  )
}
