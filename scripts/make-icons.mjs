// Renders the app icons from one SVG. Run with: npm run icons
import sharp from 'sharp'
import { mkdirSync, writeFileSync } from 'node:fs'

const INK = '#0f1726'
const CLOUD = '#fcfdfe'
const SKY = '#a9cdee'

const needle = `
  <path d="M45.5 17.2 18.600 28.900c-1.500.700-1.400 2.800.200 3.300l9.600 3 3 9.600c.500 1.600 2.600 1.700 3.300.200l11.700-26.900c.4-.900-.5-1.800-1.400-1.400Z" fill="${CLOUD}"/>
  <path d="m28.400 35.200 3 9.600c.500 1.600 2.600 1.700 3.300.200l11.700-26.900c.2-.5 0-.9-.3-1.200L28.400 35.200Z" fill="${SKY}"/>`

// Full-bleed square (iOS and maskable icons are cropped by the system).
const full = (pad = 0) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">
  <rect width="64" height="64" fill="${INK}"/>
  <g transform="translate(32 32) scale(${1 - pad}) translate(-32 -32)">${needle}</g>
</svg>`

const rounded = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">
  <rect width="64" height="64" rx="15" fill="${INK}"/>${needle}
</svg>`

mkdirSync('public/icons', { recursive: true })
writeFileSync('public/favicon.svg', rounded)
const png = (svg, size, out) => sharp(Buffer.from(svg), { density: 600 }).resize(size, size).png().toFile(out)
await png(full(0), 192, 'public/icons/icon-192.png')
await png(full(0), 512, 'public/icons/icon-512.png')
await png(full(0.22), 512, 'public/icons/icon-maskable-512.png')
await png(full(0.04), 180, 'public/apple-touch-icon.png')
console.log('icons written')
