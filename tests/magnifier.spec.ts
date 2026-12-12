import { expect, test, type Locator, type Page } from '@playwright/test'

const area = (page: Page, name = 'metro') => page.locator(`[data-demo="glass-magnifier-${name}"] [data-glass-magnifier]`)
const lens = (source: Locator) => source.locator('[data-magnifier-lens]')
const center = (source: Locator) => lens(source).evaluate(el => {
  const box = el.getBoundingClientRect()
  return { x: Math.round(box.left + box.width / 2), y: Math.round(box.top + box.height / 2) }
})
async function open(page: Page) {
  await page.goto('/docs/magnifier')
  await expect(page.locator('style[data-glass-style="glass-magnifier"]')).toHaveCount(1)
  await area(page).scrollIntoViewIfNeeded()
}

// Read the rendered canvas itself, lengthwise through the red metro line.
const lineWidth = (source: Locator) => lens(source).locator('canvas').evaluate((c: HTMLCanvasElement) => {
  if (!c.width) return 0
  const column = c.getContext('2d')!.getImageData(c.width / 2, c.height / 2 - 22, 1, 44).data
  let red = 0
  for (let i = 0; i < column.length; i += 4) {
    if (column[i] - column[i + 1] > 100 && column[i] - column[i + 2] > 100) red++
  }
  return red
})

test('the server renders one accessible copy of the artwork and the text before hydration', async ({ browser, baseURL }) => {
  const page = await browser.newPage({ baseURL, javaScriptEnabled: false })
  try {
    await page.goto('/docs/magnifier')
    await expect(area(page).getByRole('img')).toHaveCount(1)
    await expect(area(page, 'proof').getByText('Folium')).toBeVisible()
    await expect(lens(area(page))).toBeHidden()
    await expect(lens(area(page))).toHaveAttribute('aria-hidden', 'true')
  } finally {
    await page.close()
  }
})

test('WebGL magnifies the live SVG at the selected power, then settles without idle copies', async ({ page }) => {
  const errors: string[] = []
  page.on('console', m => { if (/hydration/i.test(m.text())) errors.push(m.text()) })
  await open(page)
  const source = area(page)
  const map = await source.boundingBox()
  await expect(lens(source)).toHaveAttribute('data-glass-ready', '')
  await expect(lens(source)).toHaveCSS('width', '138px')
  const point = { x: map!.width * 304 / 560, y: map!.height * 158 / 310 }
  const width = map!.width * 5 / 560
  await source.hover({ position: point })
  await expect.poll(async () => Math.abs(await lineWidth(source) - width * 2)).toBeLessThan(1.5)
  for (let i = 0; i < 2; i++) await page.getByRole('button', { name: 'Zoom in' }).click()
  await source.hover({ position: point })
  await expect.poll(async () => Math.abs(await lineWidth(source) - width * 3)).toBeLessThan(1.5)
  expect(errors).toEqual([])
  // A settled lens stays put, including while other kit controls draw.
  await page.waitForTimeout(850)
  expect(await lens(source).locator('canvas').evaluate(async (c: HTMLCanvasElement) => {
    const ctx = c.getContext('2d')!
    const copy = ctx.drawImage
    let draws = 0
    ctx.drawImage = (...args: unknown[]) => { draws++; Reflect.apply(copy, ctx, args) }
    await new Promise(resolve => setTimeout(resolve, 300))
    ctx.drawImage = copy
    return draws
  })).toBe(0)
})

test('the lens paints live text at 2.5× and responds to a slot edit without duplicating controls', async ({ page }) => {
  await open(page)
  const proof = area(page, 'proof')
  await proof.scrollIntoViewIfNeeded()
  await expect(lens(proof)).toHaveAttribute('data-glass-ready', '')
  const word = proof.getByText('Vol. XV', { exact: false })
  // A known glyph run isolates the magnified text from adjacent lines of the proof.
  await word.evaluate(el => {
    el.innerHTML = '<button style="display:block;margin:auto;font:16px monospace;color:#0000ff">MM</button>'
  })
  const button = proof.getByRole('button', { name: 'MM' })
  await expect(button).toHaveCount(1)
  const natural = (await button.boundingBox())!.width
  await button.hover()
  const glyphWidth = () => lens(proof).locator('canvas').evaluate((c: HTMLCanvasElement) => {
    const data = c.getContext('2d')!.getImageData(0, 0, c.width, c.height).data
    const columns = new Set<number>()
    for (let i = 0; i < data.length; i += 4) {
      if (data[i + 2] - data[i] > 130) columns.add((i / 4) % c.width)
    }
    return columns.size ? Math.max(...columns) - Math.min(...columns) + 1 : 0
  })
  await expect.poll(async () => Math.abs(await glyphWidth() - natural * 2.5)).toBeLessThan(5)
  await button.evaluate(el => { el.textContent = 'M' })
  await expect.poll(async () => Math.abs(await glyphWidth() - natural * 1.25)).toBeLessThan(5)
  await proof.getByRole('button', { name: 'M' }).focus()
  await page.keyboard.press('ArrowRight')
  await expect(proof.getByRole('button', { name: 'M' })).toBeFocused()
})

test('pointer follows scrolling, stops at the boundary, and hands off to keyboard navigation', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce', colorScheme: 'dark' })
  await open(page)
  const sky = area(page, 'sky')
  await sky.evaluate(el => el.scrollIntoView({ block: 'center', behavior: 'instant' }))
  await expect(lens(sky)).toBeHidden()
  await sky.hover()
  await expect(lens(sky)).toHaveAttribute('data-glass-ready', '')
  const start = await center(sky)
  await page.evaluate(() => window.scrollBy(0, 35))
  await expect.poll(async () => Math.abs((await center(sky)).y - start.y)).toBeLessThan(2)
  await sky.hover({ position: { x: 3, y: 48 } })
  await expect.poll(async () => Math.abs((await lens(sky).boundingBox())!.x - (await sky.boundingBox())!.x)).toBeLessThan(1)
  await page.mouse.move(0, 0)
  await expect(lens(sky)).toBeHidden()
  await sky.press('Home')
  await expect.poll(async () => Math.abs((await center(sky)).x - start.x)).toBeLessThan(2)
  const middle = await center(sky)
  await sky.press('Shift+ArrowRight')
  await expect.poll(async () => (await center(sky)).x - middle.x).toBe(36)
  await sky.press('Escape')
  await expect(lens(sky)).toBeHidden()
  await sky.press('Space')
  await expect(lens(sky)).toBeVisible()
  await sky.press('Tab')
  await expect(lens(sky)).toBeHidden()
})

test('no-WebGL keeps a working 2D lens in a narrow layout', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 670 })
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.addInitScript(() => {
    const get = HTMLCanvasElement.prototype.getContext
    HTMLCanvasElement.prototype.getContext = function (this: HTMLCanvasElement, kind: string, ...args: unknown[]) {
      return kind === 'webgl2' ? null : Reflect.apply(get, this, [kind, ...args])
    } as typeof get
  })
  await open(page)
  const source = area(page)
  await expect(lens(source)).not.toHaveAttribute('data-glass-ready')
  // The SVG slices horizontally on narrow screens. Use its rendered height.
  const map = (await source.boundingBox())!
  await source.hover({ position: { x: map.width / 2 + 24 * map.height / 310, y: map.height * 158 / 310 } })
  await expect.poll(async () => Math.abs(await lineWidth(source) - 10 * map.height / 310)).toBeLessThan(1.5)
  for (const stage of await page.locator('[data-demo^="glass-magnifier-"]').all()) {
    expect(await stage.evaluate(el => el.scrollWidth <= el.clientWidth)).toBe(true)
  }
})

test('touch explores horizontally, releases on lift or cancel, and leaves vertical scroll to the page', async ({ browser, baseURL }) => {
  const page = await browser.newPage({ baseURL, hasTouch: true, isMobile: true, viewport: { width: 390, height: 760 } })
  try {
    await open(page)
    const sky = area(page, 'sky')
    await sky.evaluate(el => el.scrollIntoView({ block: 'center', behavior: 'instant' }))
    const box = (await sky.boundingBox())!
    const x = Math.round(box.x + box.width / 2)
    const y = Math.round(box.y + box.height * .78)
    const session = await page.context().newCDPSession(page)
    const touch = (type: 'touchStart' | 'touchMove' | 'touchCancel' | 'touchEnd', dx = 0, dy = 0) =>
      session.send('Input.dispatchTouchEvent', { type, touchPoints: ['touchEnd', 'touchCancel'].includes(type) ? [] : [{ x: x + dx, y: y + dy }] })
    await touch('touchStart')
    await expect(lens(sky)).toHaveAttribute('data-glass-ready', '')
    expect((await center(sky)).y).toBeLessThan(y - 48)
    await touch('touchMove', 54)
    await expect.poll(async () => (await center(sky)).x).toBeGreaterThan(x + 45)
    await touch('touchEnd')
    await expect(lens(sky)).toBeHidden()
    await touch('touchStart')
    await expect(lens(sky)).toBeVisible()
    await touch('touchCancel')
    await expect(lens(sky)).toBeHidden()
    const before = await page.evaluate(() => scrollY)
    await touch('touchStart')
    await touch('touchMove', 0, -40)
    await touch('touchMove', 0, -130)
    await touch('touchEnd')
    await expect.poll(() => page.evaluate(() => scrollY)).toBeGreaterThan(before + 20)
    await expect(lens(sky)).toBeHidden()
  } finally {
    await page.close()
  }
})
