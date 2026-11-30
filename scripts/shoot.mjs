// Dev tool: drive the app in headless Chrome and save screenshots.
// Usage: node scripts/shoot.mjs <phone|laptop> <outDir> '<json steps>'
// Steps: {"go":"plan"} {"key":"1"} {"wait":800} {"shot":"name"} {"click":"text"} {"eval":"js"} {"drag":[x1,y1,x2,y2]}
import puppeteer from 'puppeteer-core'
import { mkdirSync } from 'node:fs'

const [, , device = 'phone', outDir = 'shots', stepsJson = '[]', url = 'http://localhost:5173/'] = process.argv
const steps = JSON.parse(stepsJson)
const viewport =
  device === 'laptop'
    ? { width: 1440, height: 900, deviceScaleFactor: 1 }
    : device === 'big'
      ? { width: 1920, height: 1080, deviceScaleFactor: 1 }
      : { width: 393, height: 852, deviceScaleFactor: 2, isMobile: true, hasTouch: true }

mkdirSync(outDir, { recursive: true })
const browser = await puppeteer.launch({
  executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  headless: 'new',
  args: ['--hide-scrollbars', '--force-color-profile=srgb', '--enable-unsafe-swiftshader'],
})
try {
  const page = await browser.newPage()
  await page.setViewport(viewport)
  if (process.env.REDUCED) await page.emulateMediaFeatures([{ name: 'prefers-reduced-motion', value: 'reduce' }])
  const errors = []
  page.on('pageerror', (e) => errors.push(String(e)))
  page.on('console', (m) => {
    if (m.type() === 'error') errors.push(m.text())
  })
  await page.goto(url, { waitUntil: 'networkidle0' })
  await page.evaluate(() => document.fonts.ready)
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms))
  for (const s of steps) {
    if (s.go) await page.evaluate((screen) => window.__app.getState().go(screen), s.go)
    if (s.key) await page.keyboard.press(s.key)
    if (s.eval) await page.evaluate(s.eval)
    if (s.click) {
      const ok = await page.evaluate((text) => {
        const els = [...document.querySelectorAll('button, [role=tab], a, [data-click]')]
        const el = els.find((e) => (e.getAttribute('aria-label') || e.textContent || '').trim().includes(text))
        if (el) el.click()
        return !!el
      }, s.click)
      if (!ok) console.log('click target not found:', s.click)
    }
    if (s.drag) {
      const [x1, y1, x2, y2] = s.drag
      await page.mouse.move(x1, y1)
      await page.mouse.down()
      for (let i = 1; i <= 8; i++) await page.mouse.move(x1 + ((x2 - x1) * i) / 8, y1 + ((y2 - y1) * i) / 8)
      await page.mouse.up()
    }
    if (s.wait) await sleep(s.wait)
    if (s.shot) await page.screenshot({ path: `${outDir}/${s.shot}.png` })
  }
  if (errors.length) console.log('PAGE ERRORS:\n' + [...new Set(errors)].slice(0, 12).join('\n'))
  else console.log('no page errors')
} finally {
  await browser.close()
}
