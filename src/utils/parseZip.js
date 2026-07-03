import JSZip from 'jszip'
import Papa from 'papaparse'

/**
 * Normalize CSV headers: trim, lowercase, replace spaces with underscores
 */
function normalizeHeader(h) {
  return h.trim().toLowerCase().replace(/\s+/g, '_').replace(/-/g, '_')
}

/**
 * Detect if a CSV file is an amount file or cost file based on filename and columns
 */
function detectFileType(filename, columns) {
  const f = filename.toLowerCase()
  if (f.startsWith('amount') || f.includes('amount')) return 'amount'
  if (f.startsWith('cost') || f.includes('cost')) return 'cost'
  // Fallback: detect by columns
  if (columns.includes('api_key_name') || columns.includes('api_key')) return 'amount'
  if (columns.includes('utc_date') || columns.includes('wallet_type')) return 'cost'
  return 'unknown'
}

/**
 * Parse a single CSV string using PapaParse
 */
function parseCSV(content) {
  return new Promise((resolve) => {
    Papa.parse(content, {
      header: true,
      skipEmptyLines: 'greedy',
      dynamicTyping: true,
      transformHeader: normalizeHeader,
      complete: (results) => resolve(results),
    })
  })
}

/**
 * Main ZIP parser — extracts all CSVs and categorizes them
 * @param {File} file - The uploaded ZIP file
 * @param {Function} onProgress - Progress callback({ filesFound, filesProcessed, rowsProcessed })
 * @returns {{ amountData, costData, filesFound, rowsProcessed, errors }}
 */
export async function parseZipFile(file, onProgress = () => {}) {
  const zip = await JSZip.loadAsync(file)

  const csvEntries = []
  zip.forEach((relativePath, zipEntry) => {
    if (!zipEntry.dir && /\.csv$/i.test(relativePath)) {
      csvEntries.push({ path: relativePath, entry: zipEntry })
    }
  })

  const result = {
    amountData: [],
    costData: [],
    unknownData: [],
    filesFound: csvEntries.map((e) => e.path),
    rowsProcessed: 0,
    errors: [],
  }

  onProgress({ filesFound: csvEntries.length, filesProcessed: 0, rowsProcessed: 0 })

  for (let i = 0; i < csvEntries.length; i++) {
    const { path, entry } = csvEntries[i]
    try {
      const content = await entry.async('string')
      const parsed = await parseCSV(content)

      if (parsed.errors.length > 0) {
        const criticalErrors = parsed.errors.filter((e) => e.type === 'FieldMismatch' || e.type === 'Quotes')
        if (criticalErrors.length > 0) {
          result.errors.push(`${path}: ${criticalErrors.map((e) => e.message).join('; ')}`)
        }
      }

      const rows = parsed.data.filter((r) => Object.keys(r).length > 1)
      const columns = parsed.meta.fields || []
      const filename = path.split('/').pop()
      const fileType = detectFileType(filename, columns)

      if (fileType === 'amount') {
        result.amountData.push(...rows.map((r) => ({ ...r, _source: filename })))
      } else if (fileType === 'cost') {
        result.costData.push(...rows.map((r) => ({ ...r, _source: filename })))
      } else {
        result.unknownData.push(...rows)
        result.errors.push(`${path}: Could not determine file type (columns: ${columns.join(', ')})`)
      }

      result.rowsProcessed += rows.length
      onProgress({ filesFound: csvEntries.length, filesProcessed: i + 1, rowsProcessed: result.rowsProcessed })
    } catch (err) {
      result.errors.push(`${path}: ${err.message}`)
    }
  }

  return result
}

/**
 * Parse a CSV file directly (no ZIP wrapper)
 */
export async function parseCSVFile(file) {
  const content = await file.text()
  const parsed = await parseCSV(content)
  const rows = parsed.data.filter((r) => Object.keys(r).length > 1)
  const columns = parsed.meta.fields || []
  const fileType = detectFileType(file.name, columns)
  return { rows, columns, fileType }
}
