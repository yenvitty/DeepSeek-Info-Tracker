/**
 * Generates simple PNG icons for the Chrome Extension using Canvas API (Node.js + canvas package).
 * Run: node scripts/generate-icons.js
 *
 * If you don't have the canvas package, you can use any image editor to create:
 *   public/icons/icon16.png   (16x16)
 *   public/icons/icon48.png   (48x48)
 *   public/icons/icon128.png  (128x128)
 *
 * Or run this script after: npm install canvas
 */

import { existsSync, mkdirSync, writeFileSync } from 'fs'
import { join, dirname } from 'path'
import { fileURLToPath } from 'url'

const __dirname = dirname(fileURLToPath(import.meta.url))
const fs = { existsSync, mkdirSync, writeFileSync }
const path = { join }

const SIZES = [16, 48, 128]

function generateIconSVG(size) {
  const padding = Math.round(size * 0.12)
  const strokeWidth = Math.max(1, size * 0.08)
  return `<svg width="${size}" height="${size}" viewBox="0 0 ${size} ${size}" xmlns="http://www.w3.org/2000/svg">
  <rect width="${size}" height="${size}" rx="${size * 0.2}" fill="#13131e"/>
  <rect width="${size}" height="${size}" rx="${size * 0.2}" fill="none" stroke="#252535" stroke-width="1"/>
  <!-- Waveform icon -->
  <polyline
    points="${padding},${size/2} ${size*0.25},${size/2} ${size*0.35},${size*0.8} ${size*0.5},${size*0.2} ${size*0.65},${size/2} ${size-padding},${size/2}"
    fill="none"
    stroke="#6366f1"
    stroke-width="${strokeWidth}"
    stroke-linecap="round"
    stroke-linejoin="round"
  />
</svg>`
}

async function main() {
  const iconsDir = path.join(__dirname, '..', 'public', 'icons')
  fs.mkdirSync(iconsDir, { recursive: true })

  // Try to use canvas if available
  let createCanvas
  try {
    const canvas = await import('canvas')
    createCanvas = canvas.createCanvas
  } catch {
    // canvas not installed — save SVGs and note
    console.log('canvas package not found. Saving SVG icons instead.')
    console.log('To get proper PNG icons, run: npm install canvas && node scripts/generate-icons.js')

    for (const size of SIZES) {
      const svgPath = path.join(iconsDir, `icon${size}.svg`)
      fs.writeFileSync(svgPath, generateIconSVG(size))
      console.log(`  Saved: public/icons/icon${size}.svg`)
    }

    // Create minimal 1x1 PNGs as placeholders (so the extension loads)
    // This is a minimal valid 1x1 transparent PNG
    const minimalPNG = Buffer.from([
      0x89,0x50,0x4e,0x47,0x0d,0x0a,0x1a,0x0a, // PNG signature
      0x00,0x00,0x00,0x0d,0x49,0x48,0x44,0x52, // IHDR chunk
      0x00,0x00,0x00,0x01,0x00,0x00,0x00,0x01, // 1x1
      0x08,0x02,0x00,0x00,0x00,0x90,0x77,0x53, // bit depth, color type
      0xde,0x00,0x00,0x00,0x0c,0x49,0x44,0x41, // IDAT start
      0x54,0x08,0xd7,0x63,0x60,0x60,0x60,0x00, // compressed data
      0x00,0x00,0x04,0x00,0x01,0x27,0x23,0x25, // IDAT end
      0x3b,0x00,0x00,0x00,0x00,0x49,0x45,0x4e, // IEND
      0x44,0xae,0x42,0x60,0x82               // IEND end
    ])

    for (const size of SIZES) {
      const pngPath = path.join(iconsDir, `icon${size}.png`)
      if (!fs.existsSync(pngPath)) {
        fs.writeFileSync(pngPath, minimalPNG)
        console.log(`  Created placeholder: public/icons/icon${size}.png`)
      }
    }
    return
  }

  // canvas is available — generate proper PNGs
  // canvas is available

  for (const size of SIZES) {
    const canvas = createCanvas(size, size)
    const ctx = canvas.getContext('2d')

    // Background
    const r = size * 0.2
    ctx.fillStyle = '#13131e'
    ctx.beginPath()
    ctx.roundRect(0, 0, size, size, r)
    ctx.fill()

    // Border
    ctx.strokeStyle = '#252535'
    ctx.lineWidth = 1
    ctx.stroke()

    // Waveform
    const pad = size * 0.12
    const sw = Math.max(1, size * 0.08)
    ctx.strokeStyle = '#6366f1'
    ctx.lineWidth = sw
    ctx.lineCap = 'round'
    ctx.lineJoin = 'round'

    ctx.beginPath()
    ctx.moveTo(pad, size / 2)
    ctx.lineTo(size * 0.25, size / 2)
    ctx.lineTo(size * 0.35, size * 0.8)
    ctx.lineTo(size * 0.5, size * 0.2)
    ctx.lineTo(size * 0.65, size / 2)
    ctx.lineTo(size - pad, size / 2)
    ctx.stroke()

    const pngPath = path.join(iconsDir, `icon${size}.png`)
    const buffer = canvas.toBuffer('image/png')
    fs.writeFileSync(pngPath, buffer)
    console.log(`  Generated: public/icons/icon${size}.png`)
  }

  console.log('\nIcons generated successfully!')
}

main().catch(console.error)
