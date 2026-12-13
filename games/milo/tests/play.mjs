import assert from 'node:assert/strict'
import { existsSync } from 'node:fs'
import { join } from 'node:path'
import { chromium } from 'playwright-core'

const executablePath = process.env.CHROMIUM_PATH ||
  ['/usr/bin/chromium', '/usr/bin/chromium-browser', '/usr/bin/google-chrome'].find(existsSync)
const browser = await chromium.launch({ executablePath })
try {
  const page = await browser.newPage({
    viewport: { width: 1200, height: 800 }, hasTouch: true, offline: true,
  })
  const errors = []
  page.on('pageerror', e => errors.push(e.message))
  page.setDefaultTimeout(3000)

  // Advance the browser's animation clock in 80 ms frames. The bundled game
  // still runs its own simulation, drawing and event handlers from file://.
  await page.addInitScript(() => {
    let now
    const queue = []
    window.requestAnimationFrame = callback => queue.push(callback)
    window.framesForTest = count => {
      now ??= performance.now()
      for (let i = 0; i < count; i++) {
        now += 80
        for (const callback of queue.splice(0)) callback(now)
      }
    }
  })
  const advance = (frames = 1) => page.evaluate(n => window.framesForTest(n), frames)
  const button = action => page.locator(`[data-action="${action}"]`)
  const tap = async action => { await button(action).tap(); await advance() }
  const press = async key => { await page.keyboard.press(key); await advance() }
  const status = () => page.getByRole('status').textContent()
  const saved = () => page.evaluate(() => JSON.parse(localStorage.getItem('milo-on-guard-v1')))
  const capture = async name => {
    if (process.env.SCREENSHOT_DIR)
      await page.screenshot({ path: join(process.env.SCREENSHOT_DIR, name + '.png') })
  }

  // Find the first visible pixel of a sprite using the canvas's native grid.
  const find = (color, top = 0) => page.locator('canvas').evaluate((canvas, { color, top }) => {
    const { width, height } = canvas
    const { data } = canvas.getContext('2d').getImageData(0, 0, width, height)
    for (let i = top * width * 4; i < data.length; i += 4) {
      if ((data[i] << 16 | data[i + 1] << 8 | data[i + 2]) === color) {
        return { x: i / 4 % width, y: Math.floor(i / 4 / width),
          scaleX: innerWidth / width, scaleY: innerHeight / height }
      }
    }
  }, { color, top })
  const chase = ({ x, y, scaleX, scaleY }) => page.touchscreen.tap(x * scaleX, (y + 12) * scaleY)

  await page.goto(new URL('../index.html', import.meta.url).href)
  await advance()
  // The wardrobe's X and Done need separate touch targets.
  for (const name of ['Close', 'Done']) {
    await tap('closet')
    await page.getByRole('button', { name, exact: true }).tap()
    await advance()
    assert.match(await status(), /Milo on Guard/)
  }
  await tap('how')
  assert.match(await status(), /How to play/)
  await press('m')
  // Fix the sequence of room and wave choices after Web Audio initializes.
  await page.evaluate(() => {
    let seed = 5
    Math.random = () => ((seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 2 ** 32)
  })
  await press('Enter')
  assert.match(await status(), /Night 1/)
  const scarf = 0xec3641
  const start = await find(scarf)
  await page.keyboard.down('ArrowRight')
  await advance(2)
  await page.keyboard.up('ArrowRight')
  const walk = await find(scarf)
  assert.ok(walk.x > start.x, 'Right arrow moves Milo')
  await press('Space')
  await advance()
  const dash = await find(scarf)
  assert.ok(dash.x - walk.x > 35, 'Dash covers more ground than walking')
  await press('Escape')
  await advance(10)
  assert.match(await status(), /paused/)
  await page.setViewportSize({ width: 390, height: 844 })
  await tap('how')
  await tap('backHelp')
  await tap('resume')
  assert.match(await status(), /Night 1/)
  const resumed = await find(scarf)
  assert.ok(Math.abs(resumed.x - dash.x) < 12, 'Resume preserves position')
  const boardTop = resumed.y - 120 // Ignore the stationary fish counter above the board.
  await tap('yarn')
  assert.ok(await find(0xffc2d9), 'Yarn appears around Milo')

  // Follow red hats and collect fish between waves. The gold ring marks a chase.
  let pursued = false
  for (let i = 0; i < 100 && /Night 1/.test(await status()); i++) {
    const hat = await find(0xff455b)
    if (await find(0xffe797)) pursued = true
    else if (hat) {
      await chase(hat)
      await tap('dash')
    } else {
      const fish = await find(0xec8428, boardTop)
      if (fish) await chase(fish)
    }
    await advance(5)
  }
  assert.ok(pursued, 'Tapping a bandit starts a pursuit')
  assert.match(await status(), /Gifts saved/)
  assert.equal(await page.locator('[data-action^="perk"]').count(), 3)
  await capture('win')
  await tap('perk0')
  assert.match(await status(), /Night 2/)
  await advance(500) // Let the thieves take all three presents.
  assert.match(await status(), /Out of gifts/)
  await capture('lose')
  const record = await saved()
  assert.equal(record.night, 2)
  assert.ok(record.best > 0 && record.fish >= 5, 'Earn enough fish to unlock Mint')
  await tap('play')
  assert.match(await status(), /Night 1/)
  await tap('pause')
  await tap('home')
  await tap('end')
  await tap('menu')
  await tap('closet')
  await tap('scarf1')
  await tap('equip')
  await page.reload()
  await advance()
  assert.deepEqual(await saved(), { ...record, scarf: 1, muted: true })
  assert.equal(await button('sound').getAttribute('aria-label'), 'Unmute')
  await tap('play')
  assert.ok(await find(0x03ac99), 'Milo wears Mint after reload')
  assert.deepEqual(errors, [])
  console.log('Offline playthrough passed', { score: record.best, fish: record.fish })
} finally {
  await browser.close()
}
