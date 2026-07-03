import Dexie from 'dexie'

export const db = new Dexie('DeepSeekTracker')

db.version(1).stores({
  // Raw uploaded data
  uploads: '++id, uploadedAt, filename',
  amountRows: '++id, uploadId, api_key_name, api_key, type, utc_date',
  costRows: '++id, uploadId, utc_date, model, wallet_type',

  // Saved snapshots / pinned views
  snapshots: '++id, name, createdAt',
})

/**
 * Save parsed data from a ZIP upload
 */
export async function saveUpload(filename, amountData, costData) {
  const uploadId = await db.uploads.add({
    filename,
    uploadedAt: new Date().toISOString(),
    amountRowCount: amountData.length,
    costRowCount: costData.length,
  })

  // Save in chunks to avoid memory issues with very large datasets
  const CHUNK = 500

  for (let i = 0; i < amountData.length; i += CHUNK) {
    await db.amountRows.bulkAdd(
      amountData.slice(i, i + CHUNK).map((r) => ({ ...r, uploadId }))
    )
  }

  for (let i = 0; i < costData.length; i += CHUNK) {
    await db.costRows.bulkAdd(
      costData.slice(i, i + CHUNK).map((r) => ({ ...r, uploadId }))
    )
  }

  return uploadId
}

/**
 * Load the most recent upload's data
 */
export async function loadLatestUpload() {
  const uploads = await db.uploads.orderBy('uploadedAt').reverse().limit(1).toArray()
  if (uploads.length === 0) return null

  const upload = uploads[0]
  const [amountData, costData] = await Promise.all([
    db.amountRows.where('uploadId').equals(upload.id).toArray(),
    db.costRows.where('uploadId').equals(upload.id).toArray(),
  ])

  return { upload, amountData, costData }
}

/**
 * Load a specific upload
 */
export async function loadUpload(uploadId) {
  const upload = await db.uploads.get(uploadId)
  if (!upload) return null

  const [amountData, costData] = await Promise.all([
    db.amountRows.where('uploadId').equals(uploadId).toArray(),
    db.costRows.where('uploadId').equals(uploadId).toArray(),
  ])

  return { upload, amountData, costData }
}

/**
 * List all uploads
 */
export async function listUploads() {
  return db.uploads.orderBy('uploadedAt').reverse().toArray()
}

/**
 * Delete an upload and all its data
 */
export async function deleteUpload(uploadId) {
  await Promise.all([
    db.amountRows.where('uploadId').equals(uploadId).delete(),
    db.costRows.where('uploadId').equals(uploadId).delete(),
    db.uploads.delete(uploadId),
  ])
}

/**
 * Clear all data
 */
export async function clearAllData() {
  await Promise.all([
    db.uploads.clear(),
    db.amountRows.clear(),
    db.costRows.clear(),
    db.snapshots.clear(),
  ])
}
