import { expect, test, type Page } from '@playwright/test'

const download = (page: Page) => page.getByRole('progressbar', { name: 'Waves.zip download' })
const activity = (page: Page) => page.getByRole('progressbar', { name: 'Walking goal' })
const syncing = (page: Page) => page.locator('[data-demo="glass-progress-sync"]')

async function openProgress(page: Page) {
  await page.goto('/docs/progress')
  await expect(page.locator('style[data-glass-style="glass-progress"]')).toHaveCount(1)
  await expect(page.locator('#glass-critical')).toHaveCount(0)
}

test('without client scripts the filled bar, ring and accessible readings are present', async ({ browser, baseURL }) => {
  const page = await browser.newPage({ baseURL, javaScriptEnabled: false })
  try {
    await page.goto('/docs/progress')
    await expect(download(page)).toHaveText('63%')
    await expect(download(page)).toHaveAttribute('aria-valuetext', '126 of 200 MB')
    await expect(download(page).locator('[data-progress-fill]')).toBeVisible()
    await expect(activity(page).locator('circle').first()).toBeVisible()
    await expect(activity(page)).toHaveAttribute('aria-valuemax', '45')
    await expect(syncing(page).locator('[role=progressbar][aria-valuenow]')).toHaveCount(0)
  } finally {
    await page.close()
  }
})

test('download can pause, reset, finish and restart without moving the glass track', async ({ page }) => {
  await openProgress(page)
  const bar = download(page)
  const fill = bar.locator('[data-progress-fill]')
  const track = bar.locator('[data-progress-track]')
  const fraction = () => fill.evaluate(el => el.getBoundingClientRect().width / el.parentElement!.getBoundingClientRect().width)
  await expect(track).toHaveAttribute('data-glass-ready', '')
  await expect(bar).toHaveAttribute('aria-valuemin', '0')
  await expect(bar).toHaveAttribute('aria-valuemax', '200')
  await expect(bar).toHaveAttribute('aria-valuenow', '126')
  expect(await fraction()).toBeCloseTo(0.63)
  await page.getByRole('button', { name: 'Resume download' }).press('Enter')
  await expect.poll(async () => Number(await bar.getAttribute('aria-valuenow'))).toBeGreaterThan(126)
  await page.getByRole('button', { name: 'Pause download' }).click()
  const paused = await bar.getAttribute('aria-valuenow')
  await expect.poll(fraction).toBeCloseTo(Number(paused) / 200)
  await expect(bar).toHaveAttribute('aria-valuenow', paused!)
  await page.getByRole('button', { name: 'Resume download' }).click()
  await expect(bar).toHaveAttribute('data-state', 'complete')
  await expect(bar).toHaveText('100%')
  await expect.poll(fraction).toBeCloseTo(1)
  await page.getByRole('button', { name: 'Download again' }).click()
  await expect(bar).toHaveAttribute('data-state', 'progressing')
  await page.getByRole('button', { name: 'Reset download' }).click()
  await expect(bar).toHaveText('0%')
  await expect(bar).toHaveAttribute('aria-valuenow', '0')
  await expect(fill).toBeHidden()
  await expect(track).toHaveAttribute('data-glass-ready', '')
})

test('the ring stops at its goal even when the displayed activity exceeds it', async ({ page }) => {
  await openProgress(page)
  const ring = activity(page)
  const arc = ring.locator('circle').first()
  const add = page.getByRole('button', { name: 'Add five minutes' })
  const remove = page.getByRole('button', { name: 'Remove five minutes' })
  await ring.scrollIntoViewIfNeeded()
  await expect(ring.locator('[data-progress-track]')).toHaveAttribute('data-glass-ready', '')
  await expect(ring).toHaveAttribute('aria-valuenow', '32')
  await expect(arc).toHaveCSS('transition-duration', /0\.45s/)
  for (let i = 0; i < 3; i++) await add.click()
  await expect(ring).toHaveAttribute('aria-valuenow', '45')
  await expect(ring).toHaveAttribute('aria-valuetext', '47 of 45 minutes')
  await expect(ring).toHaveAttribute('data-state', 'complete')
  await expect(arc).toHaveCSS('stroke-dashoffset', '0px')
  await expect(add).toBeDisabled()
  for (let i = 0; i < 10; i++) await remove.click()
  await expect(ring).toHaveAttribute('aria-valuenow', '0')
  await expect(remove).toBeDisabled()
  await expect(arc).toBeHidden()
  await expect(ring.locator('[data-progress-tip]')).toBeHidden()
})

test('null and explicit indeterminate progress animate until a total is available', async ({ page }) => {
  await openProgress(page)
  const demo = syncing(page)
  await demo.scrollIntoViewIfNeeded()
  const indicators = demo.getByRole('progressbar')
  const motion = () => indicators.evaluateAll(els => els.flatMap(el => el.getAnimations({ subtree: true })
    .filter(a => a instanceof CSSAnimation).map(a => a.animationName)).sort())
  await expect(demo.locator('[data-state=indeterminate]')).toHaveCount(2)
  await expect(demo.locator('[aria-valuenow], [aria-valuetext]')).toHaveCount(0)
  await expect.poll(motion).toEqual(['glass-progress-sweep', 'glass-progress-turn'])
  await demo.getByRole('button', { name: 'Finish sync' }).click()
  await expect(demo.locator('[data-state=complete][aria-valuenow="100"]')).toHaveCount(2)
  await expect.poll(motion).toEqual([])
  await demo.getByRole('button', { name: 'Sync again' }).click()
  await expect(demo.locator('[aria-valuenow]')).toHaveCount(0)
  await expect.poll(motion).toHaveLength(2)
})

test('compact reduced-motion fallback stays legible and usable without WebGL', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 720 })
  await page.emulateMedia({ reducedMotion: 'reduce', colorScheme: 'dark' })
  await page.addInitScript(() => {
    const get = HTMLCanvasElement.prototype.getContext
    HTMLCanvasElement.prototype.getContext = function (this: HTMLCanvasElement, kind: string, ...args: unknown[]) {
      return kind === 'webgl2' ? null : Reflect.apply(get, this, [kind, ...args])
    } as typeof get
  })
  await openProgress(page)
  const bar = download(page)
  await expect(bar.locator('[data-progress-track]')).not.toHaveAttribute('data-glass-ready')
  await expect(bar.locator('[data-progress-fill]')).toHaveCSS('background-image', /linear-gradient/)
  await expect(activity(page).locator('circle').first()).toHaveCSS('transition-duration', '0s')
  await expect(syncing(page).locator('[data-progress-orbit]')).toHaveCSS('animation-name', 'none')
  await expect(syncing(page).locator('span[data-progress-fill]')).toHaveCSS('animation-name', 'none')
  await page.getByRole('button', { name: 'Reset download' }).click()
  await expect(bar.locator('[data-progress-fill]')).toHaveCSS('width', '0px')
  for (const stage of await page.locator('[data-demo^="glass-progress-"]').all()) {
    expect(await stage.evaluate(el => el.scrollWidth <= el.clientWidth)).toBe(true)
  }
})
