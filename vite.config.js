import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { resolve } from 'path'
import { copyFileSync, mkdirSync, existsSync } from 'fs'

export default defineConfig({
  plugins: [
    react(),
    {
      name: 'copy-extension-files',
      writeBundle() {
        // Copy manifest
        if (existsSync('./public/manifest.json')) {
          copyFileSync('./public/manifest.json', './dist/manifest.json')
        }
        // Ensure icons dir exists
        try { mkdirSync('./dist/icons', { recursive: true }) } catch {}
        // Copy icons if they exist
        const iconSizes = [16, 48, 128]
        for (const size of iconSizes) {
          const src = `./public/icons/icon${size}.png`
          if (existsSync(src)) {
            copyFileSync(src, `./dist/icons/icon${size}.png`)
          }
        }
      },
    },
  ],
  base: './',
  build: {
    outDir: 'dist',
    emptyOutDir: true,
    rollupOptions: {
      input: {
        popup: resolve(__dirname, 'popup.html'),
        dashboard: resolve(__dirname, 'dashboard.html'),
        chart: resolve(__dirname, 'chart.html'),
      },
      output: {
        entryFileNames: 'assets/[name].js',
        chunkFileNames: 'assets/[name]-[hash].js',
        assetFileNames: 'assets/[name]-[hash].[ext]',
      },
    },
  },
  resolve: {
    alias: {
      '@': resolve(__dirname, 'src'),
    },
  },
})
