import { expect, test, type Locator, type Page } from '@playwright/test'

const demo = (page: Page, id: string) => page.locator('[data-demo="glass-' + id + '"]')

async function visit(page: Page, component: string) {
  await page.goto('docs/' + component + '/')
  // SSR makes the controls visible before Vue wires their event handlers.
  await expect(page.locator('style[data-glass-style="liquid-glass"]')).toHaveCount(1)
}

async function disableWebGL(page: Page) {
  await page.addInitScript(() => {
    const original = HTMLCanvasElement.prototype.getContext
    Object.defineProperty(HTMLCanvasElement.prototype, 'getContext', {
      value(this: HTMLCanvasElement, kind: string, ...args: unknown[]) {
        return kind.startsWith('webgl') ? null : Reflect.apply(original, this, [kind, ...args])
      },
    })
  })
}

test('a WebGL layer draws pixels, responds to hover and preserves button and link semantics', async ({ page }) => {
  await visit(page, 'button')
  const play = demo(page, 'button-clear').getByRole('button', { name: 'Play' })
  await play.scrollIntoViewIfNeeded()
  await expect(play).toHaveAttribute('data-glass-ready', '')
  await expect(play.locator(':scope > canvas:first-child')).toHaveAttribute('aria-hidden', 'true')
  const canvas = play.locator('canvas')
  await expect.poll(() => canvas.evaluate((el: HTMLCanvasElement) => {
    const ctx = el.getContext('2d')!
    return ctx.getImageData(0, 0, el.width, el.height).data.some((v, i) => i % 4 === 3 && v > 0)
  })).toBe(true)
  await play.hover()
  await expect.poll(() => play.evaluate(el => parseFloat(getComputedStyle(el).scale))).toBeGreaterThan(1)
  const examples = demo(page, 'button-props')
  await expect(examples.getByRole('button', { name: 'Stays put' })).toBeVisible()
  await expect(examples.getByRole('button', { name: 'xl', exact: true })).toHaveCSS('height', '64px')
  await expect(demo(page, 'button-link').getByRole('link')).toHaveAttribute('href', /\/docs\/$/)
  await expect(page.locator('style[data-glass-style="liquid-glass"]')).toHaveCount(1)
})

test('keyboard selection updates both the traveling pill and the counter', async ({ page }) => {
  await visit(page, 'tabs')
  const range = demo(page, 'tabs-basic')
  const week = range.getByRole('radio', { name: 'Week' })
  await expect(week).toBeChecked()
  await week.press('ArrowRight')
  const month = range.getByRole('radio', { name: 'Month' })
  await expect(month).toBeChecked()
  await expect(month).toBeFocused()
  await expect(month.locator('[data-glass-highlight]')).toHaveCount(1)
  await expect(range.locator('.t-reel + .sr-only')).toHaveText('214')
  await expect(range).toContainText('Distance this month')
  const layouts = demo(page, 'tabs-icons')
  await expect(layouts.getByRole('radio', { name: 'Grid' })).toBeChecked()
  await layouts.getByRole('radio', { name: 'Grid' }).press('ArrowRight')
  await expect(layouts.getByRole('radio', { name: 'Rows' })).toBeChecked()
  await expect(layouts.locator('.grid > span')).toHaveCount(2)
  const tools = demo(page, 'tabs-vertical')
  await tools.getByRole('radio', { name: 'Select' }).press('ArrowDown')
  await expect(tools.getByRole('radio', { name: 'Crop' })).toBeChecked()
  await expect(tools.getByText('Trim frame to 16:9 or 4:5')).toBeVisible()
})

test('toolbar focus moves between items across nested groups', async ({ page }) => {
  await visit(page, 'button-group')
  const bar = demo(page, 'button-group-basic').getByRole('toolbar')
  await bar.getByRole('button', { name: 'Back' }).press('ArrowRight')
  const archive = bar.getByRole('button', { name: 'Archive' })
  await expect(archive).toBeFocused()
  await archive.press('End')
  await expect(bar.getByRole('button', { name: 'More' })).toBeFocused()
  const zoom = demo(page, 'button-group-vertical')
  await zoom.getByRole('button', { name: 'Zoom in' }).press('ArrowDown')
  await expect(zoom.getByRole('button', { name: 'Zoom out' })).toBeFocused()
})

test('asynchronous actions lock, recover after errors and reset after success', async ({ page }) => {
  await disableWebGL(page)
  await visit(page, 'action-button')
  const buttons = demo(page, 'action-button-reset')
  const send = buttons.getByRole('button', { name: 'Send (fails)' })
  await send.click()
  await expect(send).toHaveAttribute('aria-busy', 'true')
  await expect(send).toBeDisabled()
  await expect(send.getByRole('status')).toHaveText('Not sent, retry')
  await expect(send).toBeEnabled()
  await expect(send).not.toHaveAttribute('data-glass-ready')
  const add = buttons.getByRole('button', { name: 'Add to cart' })
  await add.click()
  await expect(add).toHaveAttribute('data-state', 'success')
  await expect(add.getByRole('status')).toHaveText('Added')
  await expect(add).toHaveAttribute('data-state', 'idle')
})

test('CSS-only slider allows keyboard confirmation with reduced motion', async ({ page }) => {
  await disableWebGL(page)
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await visit(page, 'slide-to-confirm')
  const slider = demo(page, 'slide-to-confirm-compact').getByRole('slider', { name: 'Send' })
  await slider.press('ArrowRight')
  await expect(slider).toHaveAttribute('aria-valuenow', '10')
  await slider.press('Home')
  await expect(slider).toHaveAttribute('aria-valuenow', '0')
  await slider.press('End')
  await expect(slider).toHaveAttribute('aria-valuetext', 'Sending')
  await expect(slider).toHaveAttribute('aria-valuetext', 'Sent')
  await expect(slider).toHaveAttribute('aria-valuenow', '100')
  await expect(slider).not.toHaveAttribute('data-glass-moving')
})

test('dragging the thumb commits a slide and updates the live status', async ({ page }) => {
  await visit(page, 'slide-to-confirm')
  const alarm = demo(page, 'slide-to-confirm-mirror')
  await expect(alarm).toContainText(/\d{2}:\d{2}/)
  await expect(alarm.getByRole('button', { name: 'Snooze' })).toHaveCSS('height', '96px')
  const slider = alarm.getByRole('slider')
  await slider.scrollIntoViewIfNeeded()
  await expect(slider).toHaveCSS('width', '288px')
  const rect = await slider.boundingBox()
  if (!rect) throw new Error('Slider is not displayed')
  const y = rect.y + rect.height / 2
  await page.mouse.move(rect.x + rect.height / 2, y)
  await page.mouse.down()
  await page.mouse.move(rect.x + rect.width / 2, y, { steps: 5 })
  await expect(slider.locator('canvas')).toBeVisible()
  await expect(slider).toHaveAttribute('data-glass-moving', '')
  await page.mouse.move(rect.x + rect.width - 5, y, { steps: 5 })
  await page.mouse.up()
  await expect(slider).toHaveAttribute('data-state', 'success')
  await expect(slider.getByRole('status')).toHaveText('Stopped')
  await expect(slider.locator('canvas')).toBeVisible()
  await expect(slider).toHaveAttribute('data-state', 'idle')
  await expect(slider).toHaveAttribute('aria-valuenow', '0')
})

test('accordion controls move between cards and Escape returns focus', async ({ page }) => {
  await visit(page, 'accordion')
  const accordion = demo(page, 'accordion-basic')
  await accordion.getByRole('button', { name: 'Shahada' }).press('Enter')
  await expect(accordion.locator('[data-glass-accordion-panel][data-open]')).toBeFocused()
  const next = accordion.getByRole('button', { name: 'Next pillar' })
  await next.click()
  await expect(accordion.locator('[data-glass-accordion-item="salah"]')).toHaveAttribute('data-open', '')
  await next.press('Escape')
  await expect(accordion.getByRole('button', { name: 'Salah' })).toBeFocused()
  const tile = demo(page, 'accordion-tiles').getByRole('button', { name: 'How is zakat worked out?' })
  await tile.click()
  await expect(tile).toHaveAttribute('aria-expanded', 'true')
  await tile.click()
  await expect(tile).toHaveAttribute('aria-expanded', 'false')
})

test('carousel controls select, navigate and play on both axes', async ({ page }) => {
  await visit(page, 'carousel')
  for (const name of ['carousel-basic', 'carousel-vertical']) {
    const gallery = demo(page, name)
    await gallery.scrollIntoViewIfNeeded()
    const tabs = gallery.getByRole('tab')
    await expect(tabs).toHaveCount(7)
    await expect(tabs.nth(1)).toHaveAttribute('aria-selected', 'true')
    if (name === 'carousel-vertical') await gallery.getByRole('button', { name: 'Next slide' }).click()
    else await tabs.nth(2).click()
    await expect(tabs.nth(2)).toHaveAttribute('aria-selected', 'true')
    await tabs.nth(2).press('Home')
    await expect(tabs.first()).toHaveAttribute('aria-selected', 'true')
    if (name === 'carousel-vertical') await expect(gallery.getByRole('button', { name: 'Previous slide' })).toBeDisabled()
    await gallery.getByRole('button', { name: 'Start slide rotation' }).click()
    await expect(gallery.getByRole('button', { name: 'Pause slide rotation' })).toBeVisible()
  }
})

// The engine owns the canvas CSS box between frames. Reactive Vue renders must
// leave those dimensions intact even when the selected option or label changes.
async function center(locator: Locator) {
  const rect = await locator.boundingBox()
  if (!rect) throw new Error('Control is not displayed')
  return { x: rect.x + rect.width / 2, y: rect.y + rect.height / 2 }
}

test('dragging a tab keeps the lens visible through release and subsequent selection changes', async ({ page }) => {
  await visit(page, 'tabs')
  const range = demo(page, 'tabs-basic').getByRole('radiogroup')
  await range.scrollIntoViewIfNeeded()
  await expect(range).toHaveCSS('touch-action', 'pan-y')
  const week = range.getByRole('radio', { name: 'Week' })
  const year = range.getByRole('radio', { name: 'Year' })
  const from = await center(week)
  const to = await center(year)
  await page.mouse.move(from.x, from.y)
  await page.mouse.down()
  await page.mouse.move((from.x + to.x) / 2, to.y, { steps: 5 })
  const lens = range.locator('canvas')
  await expect(range).toHaveAttribute('data-glass-moving', '')
  await expect(lens).toBeVisible()
  await expect(week).toBeChecked()
  await page.mouse.move(to.x, to.y, { steps: 5 })
  await page.mouse.up()
  await expect(year).toBeChecked()
  await expect(lens).toBeVisible()
  await expect(range).not.toHaveAttribute('data-glass-moving')
  await week.click()
  await expect(week).toBeChecked()
  await expect(range).toHaveAttribute('data-glass-moving', '')
  await expect(week.locator('[data-glass-highlight]')).toHaveCSS('opacity', '0')
  await expect(lens).toBeVisible()
  await expect(range).not.toHaveAttribute('data-glass-moving')
  await expect(week.locator('[data-glass-highlight]')).toHaveCSS('opacity', '1')
})

test('tabs remain usable without WebGL and resize on narrow screens', async ({ page }) => {
  await disableWebGL(page)
  await page.setViewportSize({ width: 350, height: 800 })
  await visit(page, 'tabs')
  const range = demo(page, 'tabs-basic').getByRole('radiogroup')
  await expect(range).toHaveCSS('height', '36px')
  const day = range.getByRole('radio', { name: 'Day' })
  await day.click()
  await expect(day).toBeChecked()
  await expect(range).not.toHaveAttribute('data-glass-moving')
  await expect(day.locator('[data-glass-highlight]')).toBeVisible()
  await page.setViewportSize({ width: 780, height: 850 })
  await expect(range).toHaveCSS('height', '48px')
})

test('a short slide springs back without confirming, keyboard input can still finish it', async ({ page }) => {
  await visit(page, 'slide-to-confirm')
  const slider = demo(page, 'slide-to-confirm-compact').getByRole('slider')
  await slider.scrollIntoViewIfNeeded()
  const thumb = await center(slider.locator('[data-glass-slide="thumb"]'))
  await page.mouse.move(thumb.x, thumb.y)
  await page.mouse.down()
  await page.mouse.move(thumb.x + 45, thumb.y, { steps: 5 })
  await expect.poll(async () => Number(await slider.getAttribute('aria-valuenow'))).toBeGreaterThan(10)
  await page.mouse.up()
  await expect(slider).toHaveAttribute('aria-valuenow', '0')
  await expect(slider).toHaveAttribute('data-state', 'idle')
  await slider.focus()
  await page.keyboard.down('Space')
  await expect(slider).toHaveAttribute('data-state', 'pending')
  await page.keyboard.up('Space')
  await expect(slider).toHaveAttribute('data-state', 'success')
  await expect(slider.locator('canvas')).toBeVisible()
  await expect(slider).toBeFocused()
})

test('custom sweep colors are reactive and its delayed fallback flips the page', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await visit(page, 'sweep')
  const options = demo(page, 'sweep-options')
  await options.getByRole('button', { name: 'Sunset' }).click()
  await options.getByRole('radio', { name: 'Left' }).click()
  await expect(options.locator('code')).toContainText("sweepFrom(button, 'left')")
  await expect(options.getByLabel('Colour 1', { exact: true })).toHaveValue('#ffc233')
  await options.getByRole('button', { name: 'Play', exact: true }).click()
  await expect(options.getByText('Page two', { exact: true })).toBeVisible()
})

test('live weather and calendar cards refract the two moving bands without following the pointer', async ({ page }) => {
  await visit(page, 'card')
  const example = demo(page, 'card-basic')
  const host = example.locator('[data-glass-host]').filter({ hasText: 'Istanbul' })
  const calendar = example.locator('[data-glass-host]').filter({ hasText: 'Design review' })
  await host.scrollIntoViewIfNeeded()
  await expect(host).toHaveAttribute('data-glass-ready', '')
  await expect(host).toHaveCSS('width', '176px')
  await expect(host).toHaveCSS('border-radius', '28px')
  await expect(host.getByText('Istanbul')).toHaveCSS('line-height', '19.5px')
  await expect(calendar).toHaveCSS('width', '256px')
  const rows = example.locator('[data-glass-marquee]')
  await expect(rows).toHaveCount(2)
  await expect(rows.first()).toHaveCSS('animation-duration', '40s')
  await expect(rows.first()).toHaveCSS('animation-direction', 'normal')
  await expect(rows.last()).toHaveCSS('animation-duration', '48s')
  await expect(rows.last()).toHaveCSS('animation-direction', 'reverse')
  const canvas = host.locator(':scope > canvas')
  await expect(canvas).toBeVisible()
  const signature = () => canvas.evaluate((el: HTMLCanvasElement) => {
    const pixels = el.getContext('2d')!.getImageData(0, 0, el.width, el.height).data
    let rgb = 0
    for (let i = 0; i < pixels.length; i += 64) rgb += pixels[i] + 3 * pixels[i + 1] + 5 * pixels[i + 2]
    return rgb
  })
  const original = await signature()
  expect(original).toBeGreaterThan(0)
  await expect.poll(signature).not.toBe(original)
  const point = await center(host)
  await page.mouse.move(point.x, point.y)
  await page.mouse.down()
  await page.mouse.move(point.x + 100, point.y, { steps: 4 })
  await expect(host).toHaveCSS('translate', 'none')
  await expect(host).toHaveCSS('scale', 'none')
  await page.mouse.up()
  await page.setViewportSize({ width: 390, height: 844 })
  await expect(calendar).not.toBeVisible()
  await expect(host).toBeVisible()
  await expect(canvas).toBeVisible()
})

test('reduced motion freezes the card background and CSS frost survives missing WebGL', async ({ page }) => {
  await disableWebGL(page)
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await visit(page, 'card')
  const example = demo(page, 'card-basic')
  const host = example.locator('[data-glass-host]').first()
  await expect(host).not.toHaveAttribute('data-glass-ready')
  await expect(host).toHaveCSS('backdrop-filter', /blur\(3px\)/)
  await expect(example.locator('[data-glass-marquee]').first()).toHaveCSS('animation-name', 'none')
  await expect(host.locator('canvas')).toBeHidden()
})

test('touch dragging a tab updates only on release and preserves the live lens', async ({ browser, baseURL }) => {
  const page = await browser.newPage({ baseURL, hasTouch: true, isMobile: true, viewport: { width: 390, height: 844 } })
  try {
    await visit(page, 'tabs')
    const range = demo(page, 'tabs-basic').getByRole('radiogroup')
    await range.scrollIntoViewIfNeeded()
    const first = range.getByRole('radio', { name: 'Week' })
    const last = range.getByRole('radio', { name: 'Year' })
    const from = await center(first)
    const to = await center(last)
    const cdp = await page.context().newCDPSession(page)
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [from] })
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [to] })
    await expect(range).toHaveAttribute('data-glass-moving', '')
    await expect(first).toBeChecked()
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] })
    await expect(last).toBeChecked()
    await expect(range.locator('canvas')).toBeVisible()
    await expect(range).not.toHaveAttribute('data-glass-moving')
  } finally {
    await page.close()
  }
})

test('touch slide cancels below the threshold, then confirms with a visible thumb', async ({ browser, baseURL }) => {
  const page = await browser.newPage({ baseURL, hasTouch: true, isMobile: true, viewport: { width: 390, height: 844 } })
  try {
    await visit(page, 'slide-to-confirm')
    const slider = demo(page, 'slide-to-confirm-mirror').getByRole('slider')
    await slider.scrollIntoViewIfNeeded()
    const rect = (await slider.boundingBox())!
    const x = rect.x + rect.height / 2
    const y = rect.y + rect.height / 2
    const travel = rect.width - rect.height
    const cdp = await page.context().newCDPSession(page)
    const touch = (type: 'touchStart' | 'touchMove' | 'touchEnd', value = 0) =>
      cdp.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x: x + value * travel, y }] })
    await touch('touchStart')
    await touch('touchMove', 0.25)
    await expect.poll(async () => Number(await slider.getAttribute('aria-valuenow'))).toBeGreaterThan(10)
    await touch('touchEnd')
    await expect(slider).toHaveAttribute('aria-valuenow', '0')
    await expect(slider).toHaveAttribute('data-state', 'idle')
    await touch('touchStart')
    await touch('touchMove', 0.5)
    await expect(slider.locator('canvas')).toBeVisible()
    await touch('touchMove', 1)
    await touch('touchEnd')
    await expect(slider).toHaveAttribute('data-state', 'success')
    await expect(slider.locator('canvas')).toBeVisible()
    await expect(slider.getByRole('status')).toHaveText('Stopped')
  } finally {
    await page.close()
  }
})
