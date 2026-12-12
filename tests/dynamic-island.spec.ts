import { expect, test, type Locator, type Page } from '@playwright/test'

const demo = (page: Page, name = 'flight') => page.locator(`[data-demo="glass-dynamic-island-${name}"]`)
const button = (stage: Locator, name: string) => stage.getByRole('button', { name, exact: true })
const island = (stage: Locator) => stage.locator('[data-glass-island]')
const trigger = (stage: Locator) => island(stage).locator('[aria-expanded]')

async function visit(page: Page, name = 'flight') {
  await page.goto('/docs/dynamic-island')
  await expect(page.locator('style[data-glass-style="glass-dynamic-island"]')).toHaveCount(1)
  await expect(page.locator('#glass-critical')).toHaveCount(0)
  const stage = demo(page, name)
  await stage.scrollIntoViewIfNeeded()
  if (name === 'flight') {
    await button(stage, 'Music').click()
    await expect(island(stage)).toHaveCSS('--island-height', '180.00px')
  }
  return stage
}

// The engine copies its WebGL output onto the layer's 2D canvas. Measure
// within the host only, as the canvas reserves extra room for growth.
const coverage = (host: Locator) => host.evaluate(el => {
  const canvas = el.querySelector('canvas')!
  const rect = el.getBoundingClientRect()
  const box = canvas.getBoundingClientRect()
  const sx = canvas.width / box.width
  const sy = canvas.height / box.height
  const pixels = canvas.getContext('2d')!.getImageData(
    (rect.left - box.left) * sx, (rect.top - box.top) * sy, rect.width * sx, rect.height * sy,
  ).data
  let filled = 0
  const shades = new Set<number>()
  for (let i = 3; i < pixels.length; i += 4) {
    if (pixels[i] < 120) continue
    filled++
    shades.add(pixels[i - 3])
  }
  return filled / (pixels.length / 4) > 0.8 && shades.size > 2 && pixels[3] === 0
})

async function record(host: Locator) {
  const handle = await host.evaluateHandle(el => {
    const frames: { width: number; height: number; top: number; center: number; art: number; expanded: boolean }[] = []
    const screen = el.closest('[data-flight]')!
    const observer = new MutationObserver(() => {
      const phone = screen.getBoundingClientRect()
      const { x, y, width, height } = el.getBoundingClientRect()
      const art = el.querySelector('[data-island-activity]:not([data-island-exit]) [data-island-art]')?.getBoundingClientRect().width ?? 0
      frames.push({ width, height, top: y - phone.y, center: x + width / 2 - phone.x, art, expanded: el.getAttribute('data-expanded') === 'true' })
    })
    observer.observe(el, { attributes: true, attributeFilter: ['style', 'data-expanded'] })
    return { observer, frames }
  })
  return () => handle.evaluate(({ observer, frames }) => {
    observer.disconnect()
    return frames
  })
}

test('SSR exposes activity names, expanded actions and indeterminate progress', async ({ browser, baseURL }) => {
  const page = await browser.newPage({ baseURL, javaScriptEnabled: false })
  try {
    await page.goto('/docs/dynamic-island')
    const stage = demo(page)
    await expect(button(stage, 'Amber Sky, Mira Sol')).toHaveAttribute('aria-expanded', 'false')
    await expect(button(stage, 'Pause')).toHaveCount(0)
    const call = demo(page, 'call')
    const panel = call.locator(`[id="${await trigger(call).getAttribute('aria-controls')}"]`)
    await expect(button(panel, 'Answer')).toBeVisible()
    await expect(island(stage)).toHaveCSS('backdrop-filter', /blur/)
    await expect(demo(page, 'transfer').getByRole('progressbar')).not.toHaveAttribute('aria-valuenow')
  } finally {
    await page.close()
  }
})

test('top-centred player narrows past compact, rebounds, and reopens without replacing its layer or artwork', async ({ page }) => {
  const stage = await visit(page)
  const host = island(stage)
  await expect(host).toHaveAttribute('data-glass-ready', '')
  await expect(host).toHaveCSS('width', '374px')
  await expect(host).toHaveCSS('--island-radius', '47.90px')
  await expect.poll(() => coverage(host)).toBe(true)
  const canvas = await host.locator('canvas').elementHandle()
  const artwork = await host.locator('[data-island-art]').elementHandle()
  await expect(host.locator('[data-island-art]')).toHaveCSS('width', '58px')
  const finish = await record(host)
  await trigger(stage).click()
  await expect(host).toHaveCSS('--island-width', '150.18px')
  await expect(host).toHaveCSS('--island-height', '36.85px')
  const frames = await finish()
  const widths = frames.map(frame => frame.width)
  const low = Math.min(...widths)
  expect(low).toBeGreaterThan(90)
  expect(low).toBeLessThan(128)
  expect(Math.max(...widths.slice(widths.indexOf(low)))).toBeGreaterThan(151)
  expect(frames.some(frame => frame.art > 27 && frame.art < 54 && frame.height > 50 && frame.height < 170)).toBe(true)
  expect(frames.every(frame => Math.abs(frame.top - 19) < .2 && Math.abs(frame.center - 206) < .2)).toBe(true)
  await expect(host.locator('[data-island-art]')).toHaveCSS('width', '23px')
  await expect.poll(() => coverage(host)).toBe(true)
  await trigger(stage).click()
  await expect(host).toHaveCSS('--island-height', '180.00px')
  expect(await artwork!.evaluate(node => node.isConnected)).toBe(true)
  expect(await canvas!.evaluate(node => node.isConnected)).toBe(true)
  await page.setViewportSize({ width: 320, height: 740 })
  await stage.scrollIntoViewIfNeeded()
  await expect.poll(() => host.evaluate(el => el.clientWidth === el.parentElement!.clientWidth)).toBe(true)
  await expect.poll(() => coverage(host)).toBe(true)
  await page.setViewportSize({ width: 1280, height: 800 })
  await expect(host).toHaveCSS('width', '374px')
})

test('expanded activities swap through a smaller shape, with no outside dismissal or stale controls on interruption', async ({ page }) => {
  const stage = await visit(page)
  const host = island(stage)
  const finish = await record(host)
  await button(stage, 'Call').click()
  await expect(host).toHaveCSS('--island-height', '84.00px')
  await expect(host).toHaveCSS('--island-width', '374.00px')
  const frames = await finish()
  expect(frames.every(f => f.expanded)).toBe(true)
  expect(frames.some(f => f.width < 320)).toBe(true)
  await button(host, 'Answer').click()
  await expect(button(host, 'End call')).toBeFocused()
  await expect(stage.getByRole('status')).toHaveText('Alex Rowe, Connected')
  await button(host, 'End call').click()
  await expect(host).toHaveCSS('--island-width', '94.85px')
  await expect(host.getByRole('button')).toHaveCount(0)
  const interrupted = await stage.evaluate(async el => {
    const surface = el.querySelector<HTMLElement>('[data-glass-island]')!
    const select = (name: string) => el.querySelector<HTMLButtonElement>(`[aria-label="${name}"]`)!.click()
    select('Music')
    for (let i = 0; i < 60; i++) {
      await new Promise(requestAnimationFrame)
      if (surface.offsetWidth > 125 && surface.offsetWidth < 320 && surface.offsetHeight > 45) {
        select('Upload')
        await new Promise(requestAnimationFrame)
        select('Message')
        return true
      }
    }
    return false
  })
  expect(interrupted).toBe(true)
  await expect(host).toHaveAttribute('data-glass-island', 'notification')
  await expect(host).toHaveCSS('--island-height', '84.00px')
  await expect(host.locator('[data-island-activity]')).toHaveCount(1)
  await expect(stage.getByRole('status')).toHaveText('Meet at gate 12?, Juno Kim')
  await expect(stage.getByRole('progressbar')).toHaveCount(0)
  await expect.poll(() => coverage(host)).toBe(true)
})

test('keyboard controls, focus return, outside press and upload completion', async ({ page }) => {
  const stage = await visit(page)
  const host = island(stage)
  const header = trigger(stage)
  const bars = host.locator('[data-island-wave] span')
  await expect(bars.first()).toHaveCSS('animation-name', 'glass-island-wave')
  await button(host, 'Pause').press('Enter')
  await expect(bars.first()).toHaveCSS('animation-name', 'none')
  await button(host, 'Play').press('Space')
  await button(host, 'Next track').press('Enter')
  await expect(header).toHaveAccessibleName('Soft Focus, August Isle')
  await page.keyboard.press('Escape')
  await expect(header).toBeFocused()
  await expect(header).toHaveAttribute('aria-expanded', 'false')
  await expect(host.getByRole('button')).toHaveCount(1)
  await header.press('Space')
  await page.keyboard.press('Tab')
  await expect(host.getByRole('slider')).toBeFocused()
  await button(host, 'Save track').click()
  await expect(button(host, 'Save track')).toHaveAttribute('aria-pressed', 'true')
  await expect(header).toHaveAttribute('aria-expanded', 'true')
  await stage.getByText('Boarding', { exact: true }).click()
  await expect(header).toHaveAttribute('aria-expanded', 'false')
  await button(stage, 'Upload').click()
  const progress = stage.getByRole('progressbar')
  await expect(progress).toHaveAccessibleName('Boarding pass')
  await expect.poll(async () => Number(await progress.getAttribute('aria-valuenow'))).toBeGreaterThan(0)
  await expect(progress).toHaveAttribute('aria-valuenow', '100')
  await expect(stage.getByRole('status')).toContainText('Complete')
  await expect(host.locator('[data-island-arc]')).toHaveCSS('stroke-dashoffset', '0px')
  await expect(button(stage, 'Upload')).toBeFocused()
  await button(stage, 'Upload').click()
  await expect.poll(async () => Number(await progress.getAttribute('aria-valuenow'))).toBeLessThan(100)
})

test('uncontrolled disclosure, inline actions and focus on a call', async ({ page }) => {
  const call = await visit(page, 'call')
  await button(call, 'Answer').press('Enter')
  await expect(button(call, 'Mute')).toBeFocused()
  await button(call, 'Mute').press('Space')
  await expect(call.getByRole('status')).toHaveText('Alex Rowe, Muted')
  await page.keyboard.press('Escape')
  const header = button(call, 'Alex Rowe, Muted')
  await expect(header).toBeFocused()
  await expect(header).toHaveAttribute('aria-expanded', 'false')
  await header.press('Enter')
  await expect(button(call, 'Mute')).toHaveAttribute('aria-pressed', 'true')
  await button(call, 'End call').press('Space')
  await expect(button(call, 'Try again')).toBeFocused()
  await button(call, 'Try again').press('Enter')
  await expect(button(call, 'Answer')).toBeFocused()
})

test('unknown progress, a paired activity and safe separation at 320px', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 740 })
  const sync = await visit(page, 'transfer')
  const progress = sync.getByRole('progressbar')
  await expect(progress).not.toHaveAttribute('aria-valuenow')
  await expect(sync.locator('[data-island-spinner]')).toHaveCSS('animation-name', 'glass-island-spin')
  await sync.getByRole('slider').press('ArrowRight')
  await expect(progress).toHaveAttribute('aria-valuenow', '1')
  await sync.getByRole('slider').press('End')
  await expect(progress).toHaveAttribute('aria-valuenow', '100')
  await button(sync, 'Reset sync').click()
  await expect(progress).not.toHaveAttribute('aria-valuenow')
  await trigger(sync).click()
  await expect(island(sync)).toHaveCSS('--island-offset', '-35.00px')
  const companion = sync.locator('[data-island-companion]')
  await expect(companion).toHaveAttribute('data-glass-ready', '')
  await button(companion, 'Pause audio').click()
  await expect(button(companion, 'Resume audio')).toBeVisible()
  const left = await island(sync).boundingBox()
  const right = await companion.boundingBox()
  expect(right!.x - left!.x - left!.width).toBeCloseTo(7.58, 1)
  expect(Math.abs((right!.x + right!.width + left!.x) / 2 - 160)).toBeLessThan(1)
  await trigger(sync).click()
  await expect(companion).toHaveCount(0)
})

test.describe('narrow touch screens', () => {
  test.use({ hasTouch: true, viewport: { width: 320, height: 740 }, colorScheme: 'dark' })
  for (const reduced of [false, true]) {
    test(`hold opens, upward drag dismisses and taps work with ${reduced ? 'reduced motion and CSS fallback' : 'normal motion and WebGL'}`, async ({ page }) => {
      if (reduced) {
        await page.emulateMedia({ reducedMotion: 'reduce' })
        await page.addInitScript(() => {
          const get = HTMLCanvasElement.prototype.getContext
          HTMLCanvasElement.prototype.getContext = function (this: HTMLCanvasElement, kind: string, ...args: unknown[]) {
            return kind === 'webgl2' ? null : Reflect.apply(get, this, [kind, ...args])
          } as typeof get
        })
      }
      const stage = await visit(page)
      const surface = island(stage)
      if (reduced) {
        await expect(surface).not.toHaveAttribute('data-glass-ready')
        await expect(surface).toHaveCSS('backdrop-filter', /blur/)
        await expect(surface.locator('[data-island-wave] span').first()).toHaveCSS('animation-name', 'none')
        await expect(demo(page, 'transfer').locator('[data-island-spinner]')).toHaveCSS('animation-name', 'none')
      } else {
        await expect(surface).toHaveAttribute('data-glass-ready', '')
      }
      await button(stage, 'Pause').tap()
      await button(stage, 'Next track').tap()
      const header = trigger(stage)
      await expect(header).toHaveAccessibleName('Soft Focus, August Isle')
      await header.tap()
      await expect(surface).toHaveCSS('--island-width', '150.18px')
      const touch = await page.context().newCDPSession(page)
      const start = async () => {
        const rect = (await header.boundingBox())!
        const point = { x: rect.x + rect.width / 2, y: rect.y + rect.height / 2 }
        await touch.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [point] })
        return point
      }
      const end = () => touch.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] })
      await start()
      await expect(header).toHaveAttribute('aria-expanded', 'true')
      await end()
      await expect(surface).toHaveCSS('--island-height', '180.00px')
      await button(stage, 'Play').tap()
      const point = await start()
      await touch.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: point.x, y: point.y - 42 }] })
      await end()
      await expect(header).toHaveAttribute('aria-expanded', 'false')
      for (const label of ['Message', 'Upload', 'Idle', 'Music']) {
        await button(stage, label).tap()
        await expect(button(stage, label)).toHaveAttribute('aria-pressed', 'true')
      }
      await expect(surface).toHaveCSS('--island-height', '180.00px')
      expect(await stage.evaluate(el => {
        const bounds = el.firstElementChild!.getBoundingClientRect()
        return el.scrollWidth <= el.clientWidth && [...el.querySelectorAll('button:not([inert] *)')].every(node => {
          const box = node.getBoundingClientRect()
          return box.left >= bounds.left && box.right <= bounds.right && box.top >= bounds.top && box.bottom <= bounds.bottom
        })
      })).toBe(true)
      await button(stage, 'Call').tap()
      await button(stage, 'Answer').tap()
      await expect(button(stage, 'End call')).toBeVisible()
      await expect(header).toHaveAttribute('aria-expanded', 'true')
    })
  }
})
