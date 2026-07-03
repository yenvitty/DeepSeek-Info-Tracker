/**
 * Default pricing (per token)
 */
export const DEFAULT_PRICING = {
  output_tokens: 4.2e-7,          // $0.42 / 1M tokens
  input_cache_hit_tokens: 2.8e-8, // $0.028 / 1M tokens
  input_cache_miss_tokens: 2.8e-7, // $0.28 / 1M tokens
  request_count: 0,
}

/**
 * Token type labels
 */
export const TOKEN_LABELS = {
  output_tokens: 'Output',
  input_cache_hit_tokens: 'Cache Hit',
  input_cache_miss_tokens: 'Cache Miss',
  request_count: 'Requests',
}

/**
 * Chart colors for token types
 */
export const TOKEN_COLORS = {
  output_tokens: '#6366f1',
  input_cache_hit_tokens: '#10b981',
  input_cache_miss_tokens: '#f59e0b',
  request_count: '#06b6d4',
}

/**
 * Calculate cost for a single amount row
 */
export function calcRowCost(row, pricing = DEFAULT_PRICING) {
  const type = (row.type || '').toLowerCase().replace(/ /g, '_')
  if (type === 'request_count') return 0
  const price = pricing[type] ?? DEFAULT_PRICING[type] ?? 0
  return (row.amount || 0) * price
}

/**
 * Calculate original cost using the price column from CSV
 */
export function calcOriginalCost(row) {
  const type = (row.type || '').toLowerCase()
  if (type === 'request_count') return 0
  return (row.amount || 0) * (row.price || 0)
}

/**
 * Aggregate amount rows by API key
 * Returns array of { name, apiKey, output_tokens, input_cache_hit_tokens,
 *   input_cache_miss_tokens, request_count, totalTokens, originalCost,
 *   calculatedCost, costPer1KTokens }
 */
export function aggregateByApiKey(amountData, pricing = DEFAULT_PRICING) {
  const keyMap = {}

  for (const row of amountData) {
    const name = row.api_key_name || row.api_key || 'Unknown'
    const key = row.api_key || ''

    if (!keyMap[name]) {
      keyMap[name] = {
        name,
        apiKey: key,
        output_tokens: 0,
        input_cache_hit_tokens: 0,
        input_cache_miss_tokens: 0,
        request_count: 0,
        originalCost: 0,
        calculatedCost: 0,
        models: new Set(),
        dates: new Set(),
        rows: [],
      }
    }

    const entry = keyMap[name]
    const type = (row.type || '').toLowerCase().replace(/ /g, '_')

    if (type in entry) {
      entry[type] += row.amount || 0
    }

    entry.originalCost += calcOriginalCost(row)
    entry.calculatedCost += calcRowCost(row, pricing)

    if (row.model) entry.models.add(row.model)
    if (row.utc_date) entry.dates.add(row.utc_date)
    entry.rows.push(row)
  }

  return Object.values(keyMap).map((k) => {
    const totalTokens = k.output_tokens + k.input_cache_hit_tokens + k.input_cache_miss_tokens
    return {
      ...k,
      totalTokens,
      models: [...k.models],
      dates: [...k.dates].sort(),
      costPer1KTokens: totalTokens > 0 ? (k.calculatedCost / totalTokens) * 1000 : 0,
    }
  })
}

/**
 * Get daily cost stats from cost CSV data
 */
export function getDailyCostStats(costData) {
  const daily = {}

  for (const row of costData) {
    const date = row.utc_date || row.date || ''
    if (!date) continue
    const d = String(date).trim()

    if (!daily[d]) {
      daily[d] = { date: d, totalCost: 0, byModel: {}, byWalletType: {} }
    }

    daily[d].totalCost += row.cost || 0

    if (row.model) {
      daily[d].byModel[row.model] = (daily[d].byModel[row.model] || 0) + (row.cost || 0)
    }
    if (row.wallet_type) {
      daily[d].byWalletType[row.wallet_type] = (daily[d].byWalletType[row.wallet_type] || 0) + (row.cost || 0)
    }
  }

  return Object.values(daily).sort((a, b) => a.date.localeCompare(b.date))
}

/**
 * Get daily token stats from amount CSV data (if dates are present)
 */
export function getDailyTokenStats(amountData) {
  const daily = {}

  for (const row of amountData) {
    const date = row.utc_date || row.date || ''
    if (!date) continue
    const d = String(date).trim()

    if (!daily[d]) {
      daily[d] = {
        date: d,
        output_tokens: 0,
        input_cache_hit_tokens: 0,
        input_cache_miss_tokens: 0,
        request_count: 0,
      }
    }

    const type = (row.type || '').toLowerCase().replace(/ /g, '_')
    if (type in daily[d]) {
      daily[d][type] += row.amount || 0
    }
  }

  return Object.values(daily).sort((a, b) => a.date.localeCompare(b.date))
}

/**
 * Get token distribution totals
 */
export function getTokenDistribution(amountData) {
  const totals = {
    output_tokens: 0,
    input_cache_hit_tokens: 0,
    input_cache_miss_tokens: 0,
    request_count: 0,
  }

  for (const row of amountData) {
    const type = (row.type || '').toLowerCase().replace(/ /g, '_')
    if (type in totals) {
      totals[type] += row.amount || 0
    }
  }

  return totals
}

/**
 * Get all unique models from cost data
 */
export function getModels(costData) {
  return [...new Set(costData.map((r) => r.model).filter(Boolean))].sort()
}

/**
 * Get all unique wallet types from cost data
 */
export function getWalletTypes(costData) {
  return [...new Set(costData.map((r) => r.wallet_type).filter(Boolean))].sort()
}

/**
 * Get date range from cost data
 */
export function getDateRange(costData) {
  const dates = costData.map((r) => r.utc_date || r.date).filter(Boolean).map(String).sort()
  return { min: dates[0] || null, max: dates[dates.length - 1] || null }
}

/**
 * Compute top-level KPIs
 */
export function getKPIs(amountData, costData, pricing = DEFAULT_PRICING) {
  const keyStats = aggregateByApiKey(amountData, pricing)
  const dailyStats = getDailyCostStats(costData)
  const tokenDist = getTokenDistribution(amountData)

  const totalCostFromCSV = dailyStats.reduce((s, d) => s + d.totalCost, 0)
  const totalCostCalculated = keyStats.reduce((s, k) => s + k.calculatedCost, 0)
  const totalCost = totalCostFromCSV || totalCostCalculated

  const totalTokens = tokenDist.output_tokens + tokenDist.input_cache_hit_tokens + tokenDist.input_cache_miss_tokens
  const totalRequests = tokenDist.request_count || keyStats.reduce((s, k) => s + k.request_count, 0)
  const avgCostPerDay = dailyStats.length > 0 ? totalCost / dailyStats.length : 0

  const sortedKeys = [...keyStats].sort((a, b) => b.calculatedCost - a.calculatedCost)
  const highestCostKey = sortedKeys[0]

  return {
    totalCost,
    totalCostCalculated,
    totalCostFromCSV,
    totalTokens,
    totalRequests,
    avgCostPerDay,
    highestCostKeyName: highestCostKey?.name || 'N/A',
    highestCostKeyAmount: highestCostKey?.calculatedCost || 0,
    daysCount: dailyStats.length,
    apiKeyCount: keyStats.length,
  }
}

/**
 * Apply filters to amount data
 */
export function filterAmountData(amountData, filters) {
  return amountData.filter((row) => {
    if (filters.selectedKeys?.length > 0) {
      const name = row.api_key_name || row.api_key || ''
      if (!filters.selectedKeys.includes(name)) return false
    }
    if (filters.searchQuery) {
      const q = filters.searchQuery.toLowerCase()
      const name = (row.api_key_name || '').toLowerCase()
      const key = (row.api_key || '').toLowerCase()
      if (!name.includes(q) && !key.includes(q)) return false
    }
    if (filters.startDate && row.utc_date) {
      if (String(row.utc_date) < filters.startDate) return false
    }
    if (filters.endDate && row.utc_date) {
      if (String(row.utc_date) > filters.endDate) return false
    }
    return true
  })
}

/**
 * Apply filters to cost data
 */
export function filterCostData(costData, filters) {
  return costData.filter((row) => {
    const date = String(row.utc_date || row.date || '')
    if (filters.startDate && date && date < filters.startDate) return false
    if (filters.endDate && date && date > filters.endDate) return false
    if (filters.selectedModels?.length > 0 && row.model) {
      if (!filters.selectedModels.includes(row.model)) return false
    }
    if (filters.selectedWalletTypes?.length > 0 && row.wallet_type) {
      if (!filters.selectedWalletTypes.includes(row.wallet_type)) return false
    }
    return true
  })
}
