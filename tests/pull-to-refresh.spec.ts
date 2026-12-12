import { expect, test, type Locator, type Page } from '@playwright/test'

const stage = (page: Page, name = 'journal') => page.locator('[data-demo="glass-pull-to-refresh-' + name + '"]')
const sheet = 'style[data-glass-style="glass-pull-to-refresh"]'
const drop = (demo: Locator) => demo.locator('[data-pull-button]')
const state = (demo: Locator) => demo.locator('[data-glass-pull]')
const list = (demo: Locator) => demo.locator('[data-pull-scroll]')
const travel = (demo: Locator) => state(demo).evaluate(el => parseFloat(getComputedStyle(el).getPropertyValue('--glass-pull-y')) || 0)

async function visit(page: Page, name?: string) {
  await page.goto('/docs/pull-to-refresh')
  await expect(page.locator(sheet)).toHaveCount(1)
  await expect(page.locator('#glass-critical')).toHaveCount(0)
  const demo = stage(page, name)
  await demo.scrollIntoViewIfNeeded()
  return demo
}

async function start(page: Page, el: Locator) {
  const box = (await el.boundingBox())!
  const x = box.x + box.width * .42, y = box.y + box.height * .35
  await page.mouse.move(x, y)
  await page.mouse.down()
  return (distance: number, dx = 0) => page.mouse.move(x + dx, y + distance, { steps: 5 })
}

async function noWebGL(page: Page) {
  await page.addInitScript(() => {
    const get = HTMLCanvasElement.prototype.getContext
    HTMLCanvasElement.prototype.getContext = function (this: HTMLCanvasElement, kind: string, ...args: unknown[]) {
      return kind === 'webgl2' ? null : Reflect.apply(get, this, [kind, ...args])
    } as typeof get
  })
}

// Sample the alpha of the actual shared WebGL output copied to this 2D canvas.
// The glass is opaque at the bead and drop and much thinner across the neck.
async function profile(demo: Locator) {
  return drop(demo).locator('canvas').evaluate((canvas: HTMLCanvasElement) => {
    const view = canvas.getContext('2d')!
    const k = canvas.width / canvas.getBoundingClientRect().width
    function span(y: number) {
      const row = view.getImageData(0, Math.round(y * k), canvas.width, 1).data
      let count = 0
      for (let i = 3; i < row.length; i += 4) if (row[i] > 140) count++
      return Math.round(count / k)
    }
    return [38, 75, 112].map(span)
  })
}

test('the server renders local cards, a keyboard control and CSS glass without scripts', async ({ browser, baseURL }) => {
  const page = await browser.newPage({ baseURL, javaScriptEnabled: false })
  try {
    await page.goto('/docs/pull-to-refresh')
    const demo = stage(page)
    await expect(drop(demo)).toHaveAccessibleName('Refresh')
    await expect(drop(demo).locator('[data-pull-icon] [data-glass-fallback]')).toHaveCSS('backdrop-filter', /blur/)
    await expect(list(demo)).toHaveAccessibleName('Latest postcards')
    await expect(list(demo).getByRole('article')).toHaveCount(3)
    await expect(demo.getByRole('status')).toHaveText('Pull to refresh')
  } finally {
    await page.close()
  }
})

test('the WebGL lens stretches, thins and springs into a single droplet until the Promise resolves', async ({ page }) => {
  const demo = await visit(page)
  const saved = demo.getByRole('button', { name: 'Save Lago di Braies' })
  await saved.click()
  await expect(saved).toHaveAttribute('aria-pressed', 'true')
  await expect(drop(demo)).toHaveAttribute('data-glass-ready', '')
  const before = await profile(demo)
  expect(before[0]).toBeGreaterThan(40)
  expect(before.slice(1)).toEqual([0, 0])
  const move = await start(page, list(demo))
  await move(40)
  await expect(demo.getByRole('status')).toHaveText('Keep pulling')
  expect(await travel(demo)).toBeCloseTo(30.5, 0)
  await move(108)
  await expect(demo.getByRole('status')).toHaveText('Release to refresh')
  await expect.poll(async () => (await profile(demo))[2]).toBeGreaterThan(40)
  const [bead, neck, lower] = await profile(demo)
  expect(bead).toBeGreaterThan(neck)
  expect(neck).toBeGreaterThan(2)
  expect(lower).toBeGreaterThan(bead)
  expect(await travel(demo)).toBeGreaterThan(64)
  await expect(demo.locator('h4').first()).toHaveText('Lago di Braies')
  await page.mouse.up()
  await expect(drop(demo)).toHaveAttribute('aria-busy', 'true')
  await expect(list(demo)).toHaveAttribute('aria-busy', 'true')
  await drop(demo).evaluate((el: HTMLButtonElement) => { el.click(); el.click() })
  await expect.poll(() => travel(demo)).toBeCloseTo(12, 0)
  await expect.poll(async () => (await profile(demo))[1]).toBe(0)
  await expect(demo.getByRole('status')).toHaveText('Up to date')
  await expect(drop(demo)).toHaveAttribute('aria-busy', 'false')
  await expect(demo.locator('h4').first()).toHaveText('Mount Rainier')
  await expect(saved).toHaveAttribute('aria-pressed', 'true')
  await expect.poll(() => travel(demo)).toBe(0)
  await expect.poll(() => profile(demo)).toEqual(before)
  await expect(state(demo)).toHaveAttribute('data-glass-pull', 'idle')
  await expect(demo.locator('h4').first()).toHaveText('Mount Rainier')
})

test('short, horizontal, reversed and cancelled pulls and inner controls never refresh', async ({ page }) => {
  const demo = await visit(page)
  const idle = () => expect(state(demo)).toHaveAttribute('data-glass-pull', 'idle')
  const short = await start(page, drop(demo))
  await short(22)
  await page.mouse.up()
  await idle()
  const sideways = await start(page, drop(demo))
  await sideways(0, 15)
  await page.mouse.up()
  await idle()
  const horizontal = await start(page, list(demo))
  await horizontal(20, 65)
  await horizontal(120, 65)
  await page.mouse.up()
  await idle()
  const reverse = await start(page, list(demo))
  await reverse(112)
  await expect(state(demo)).toHaveAttribute('data-glass-pull', 'armed')
  await reverse(25)
  await page.mouse.up()
  await idle()
  const escape = await start(page, list(demo))
  await escape(112)
  await page.keyboard.press('Escape')
  await page.mouse.up()
  await idle()
  const nested = await start(page, demo.getByRole('button', { name: 'Save Lago di Braies' }))
  await nested(116)
  await page.mouse.up()
  await idle()
  await list(demo).evaluate(el => { el.scrollTop = 92 })
  const scrolled = await start(page, list(demo))
  await scrolled(130)
  await page.mouse.up()
  await idle()
  expect(await list(demo).evaluate(el => el.scrollTop)).toBe(92)
})

test('keyboard refresh stays focused, announces failure, keeps stale data and retries', async ({ page }) => {
  const demo = await visit(page, 'parcel')
  await drop(demo).press('Enter')
  await expect(demo.getByRole('status')).toHaveText('Refreshing…')
  await expect(drop(demo)).toBeFocused()
  await expect(drop(demo)).toHaveAccessibleName('Retry tracking')
  await expect(demo.getByRole('status')).toHaveText('Tracking failed')
  await expect(demo.getByText('On the way', { exact: true }).first()).toBeVisible()
  await expect(demo.getByText(/Offline\. Tap/)).toBeVisible()
  await page.keyboard.press('Space')
  await expect(demo.getByRole('status')).toHaveText('Up to date')
  await expect(drop(demo)).toBeFocused()
  await expect(demo.getByRole('heading', { name: 'Out for delivery' })).toBeVisible()
})

test('CSS fallback still springs and respects a custom threshold and disabled state', async ({ page }) => {
  await noWebGL(page)
  const demo = await visit(page, 'trains')
  await expect(drop(demo)).not.toHaveAttribute('data-glass-ready')
  await expect(drop(demo).locator('[data-pull-icon] [data-glass-fallback]')).toBeVisible()
  const paused = demo.getByRole('checkbox')
  await paused.check()
  await expect(drop(demo)).toBeDisabled()
  const blocked = await start(page, list(demo))
  await blocked(110)
  await page.mouse.up()
  await expect(demo.getByRole('status')).toHaveText('Times paused')
  expect(await travel(demo)).toBe(0)
  await paused.uncheck()
  const move = await start(page, list(demo))
  await move(56)
  await expect(state(demo)).toHaveAttribute('data-glass-pull', 'armed')
  expect(await travel(demo)).toBeGreaterThan(64)
  await page.mouse.up()
  await expect(demo.getByText('3 min')).toBeVisible()
  await expect.poll(() => travel(demo)).toBe(0)
})

test.describe('real touch on a 320 px screen', () => {
  test.use({ viewport: { width: 320, height: 740 }, hasTouch: true, isMobile: true, colorScheme: 'dark' })
  for (const reduced of [false, true]) {
    test('native scroll, touch cancellation and successful refresh' + (reduced ? ' with reduced motion' : ''), async ({ page }) => {
      if (reduced) await page.emulateMedia({ reducedMotion: 'reduce' })
      const demo = await visit(page)
      for (const name of ['journal', 'parcel', 'trains']) {
        expect(await stage(page, name).evaluate(el => el.scrollWidth <= el.clientWidth &&
          [...el.querySelectorAll('[data-pull-scroll]')].every(box => box.scrollWidth <= box.clientWidth))).toBe(true)
      }
      const cdp = await page.context().newCDPSession(page)
      const rect = (await list(demo).boundingBox())!
      const x = Math.round(rect.x + rect.width / 2), y = Math.round(rect.y + 110)
      const dispatch = (type: 'touchStart' | 'touchMove' | 'touchCancel' | 'touchEnd', dy?: number) =>
        cdp.send('Input.dispatchTouchEvent', { type, touchPoints: dy === undefined ? [] : [{ x, y: y + dy }] })
      const scrollY = await page.evaluate(() => window.scrollY)
      await dispatch('touchStart', 0)
      await dispatch('touchMove', 40)
      await dispatch('touchMove', 105)
      await expect(state(demo)).toHaveAttribute('data-glass-pull', 'armed')
      if (reduced) expect(await travel(demo)).toBe(0)
      else expect(await travel(demo)).toBeGreaterThan(64)
      await dispatch('touchCancel')
      await expect(state(demo)).toHaveAttribute('data-glass-pull', 'idle')
      await dispatch('touchStart', 0)
      await dispatch('touchMove', 40)
      await dispatch('touchMove', 105)
      await dispatch('touchEnd')
      await expect(state(demo)).toHaveAttribute('data-glass-pull', 'refreshing')
      if (reduced) await expect(drop(demo).locator('[data-pull-spin]')).toHaveCSS('animation-name', 'none')
      await expect(demo.locator('h4').first()).toHaveText('Mount Rainier')
      expect(await page.evaluate(() => window.scrollY)).toBe(scrollY)
      await expect(state(demo)).toHaveAttribute('data-glass-pull', 'idle')
      await dispatch('touchStart', 0)
      await dispatch('touchMove', -50)
      await dispatch('touchMove', -100)
      await dispatch('touchEnd')
      await expect.poll(() => list(demo).evaluate(el => el.scrollTop)).toBeGreaterThan(0)
      await expect(state(demo)).toHaveAttribute('data-glass-pull', 'idle')
    })
  }
})

test('unmount aborts in-flight work and removes the shared sheet', async ({ page }) => {
  const errors: string[] = []
  page.on('pageerror', error => errors.push(error.message))
  const demo = await visit(page)
  await drop(demo).evaluate((el: HTMLButtonElement) => {
    // Capture only the signal created during the click. Navigation itself
    // might abort unrelated requests.
    const Native = window.AbortController
    window.AbortController = class extends Native {
      constructor() {
        super()
        this.signal.addEventListener('abort', () => { document.documentElement.dataset.refreshAborted = 'yes' })
      }
    }
    el.click()
    window.AbortController = Native
  })
  await expect(drop(demo)).toHaveAttribute('aria-busy', 'true')
  await page.locator('a.meta-link[aria-label="Next"]').click()
  await expect(page.locator(sheet)).toHaveCount(0)
  await expect(page.locator('html')).toHaveAttribute('data-refresh-aborted', 'yes')
  expect(errors).toEqual([])
})
