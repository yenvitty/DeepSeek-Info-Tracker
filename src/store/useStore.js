import { create } from 'zustand'
import { persist, createJSONStorage } from 'zustand/middleware'
import { DEFAULT_PRICING } from '@/utils/costCalculator'

// Chrome-aware storage adapter
const chromeStorage = {
  getItem: async (name) => {
    if (typeof chrome !== 'undefined' && chrome?.storage?.local) {
      return new Promise((resolve) => {
        chrome.storage.local.get(name, (result) => {
          resolve(result[name] !== undefined ? JSON.stringify(result[name]) : null)
        })
      })
    }
    return localStorage.getItem(name)
  },
  setItem: async (name, value) => {
    if (typeof chrome !== 'undefined' && chrome?.storage?.local) {
      return new Promise((resolve) => {
        chrome.storage.local.set({ [name]: JSON.parse(value) }, resolve)
      })
    }
    localStorage.setItem(name, value)
  },
  removeItem: async (name) => {
    if (typeof chrome !== 'undefined' && chrome?.storage?.local) {
      return new Promise((resolve) => chrome.storage.local.remove(name, resolve))
    }
    localStorage.removeItem(name)
  },
}

const DEFAULT_SETTINGS = {
  pricing: { ...DEFAULT_PRICING },
  currency: 'USD',
  maskKeys: true,
  showOriginalCost: false,
  alertDailyCost: null,
  alertMonthlyCost: null,
  serverUpload: false,
}

const DEFAULT_FILTERS = {
  startDate: '',
  endDate: '',
  selectedKeys: [],
  selectedModels: [],
  selectedWalletTypes: [],
  searchQuery: '',
}

export const useStore = create(
  persist(
    (set, get) => ({
      // ── Data ─────────────────────────────────────────────
      amountData: [],
      costData: [],
      uploadStatus: null, // { status, filename, filesFound, rowsProcessed, errors }
      currentUploadId: null,

      // ── Settings (persisted) ─────────────────────────────
      settings: { ...DEFAULT_SETTINGS },

      // ── Filters (not persisted) ──────────────────────────
      filters: { ...DEFAULT_FILTERS },

      // ── UI State (persisted) ─────────────────────────────
      pinnedKeys: [],
      expandedKeys: [],
      activeTab: 'dashboard', // 'upload' | 'dashboard' | 'settings'

      // ── Actions ──────────────────────────────────────────
      setData: (amountData, costData, uploadId = null) =>
        set({ amountData, costData, currentUploadId: uploadId }),

      appendData: (amountData, costData) =>
        set((s) => ({
          amountData: [...s.amountData, ...amountData],
          costData: [...s.costData, ...costData],
        })),

      setUploadStatus: (uploadStatus) => set({ uploadStatus }),

      clearData: () =>
        set({
          amountData: [],
          costData: [],
          uploadStatus: null,
          currentUploadId: null,
          filters: { ...DEFAULT_FILTERS },
        }),

      setFilters: (partial) =>
        set((s) => ({ filters: { ...s.filters, ...partial } })),

      clearFilters: () => set({ filters: { ...DEFAULT_FILTERS } }),

      setActiveTab: (activeTab) => set({ activeTab }),

      updateSettings: (partial) =>
        set((s) => ({ settings: { ...s.settings, ...partial } })),

      updatePricing: (partial) =>
        set((s) => ({
          settings: {
            ...s.settings,
            pricing: { ...s.settings.pricing, ...partial },
          },
        })),

      resetPricing: () =>
        set((s) => ({
          settings: { ...s.settings, pricing: { ...DEFAULT_PRICING } },
        })),

      togglePinKey: (keyName) =>
        set((s) => ({
          pinnedKeys: s.pinnedKeys.includes(keyName)
            ? s.pinnedKeys.filter((k) => k !== keyName)
            : [...s.pinnedKeys, keyName],
        })),

      toggleExpandKey: (keyName) =>
        set((s) => ({
          expandedKeys: s.expandedKeys.includes(keyName)
            ? s.expandedKeys.filter((k) => k !== keyName)
            : [...s.expandedKeys, keyName],
        })),

      hasData: () => {
        const s = get()
        return s.amountData.length > 0 || s.costData.length > 0
      },
    }),
    {
      name: 'deepseek-tracker-v1',
      storage: createJSONStorage(() => chromeStorage),
      // Only persist settings and UI preferences — data lives in IndexedDB
      partialize: (s) => ({
        settings: s.settings,
        pinnedKeys: s.pinnedKeys,
        activeTab: s.activeTab,
        currentUploadId: s.currentUploadId,
      }),
    }
  )
)
