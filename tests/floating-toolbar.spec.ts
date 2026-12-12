import { expect, test, type Locator, type Page } from '@playwright/test'

const demo = async (page: Page, name: string) => {
  const errors: string[] = []
  page.on('pageerror', error => errors.push(error.message))
  page.on('console', message => { if (/hydration.*mismatch/i.test(message.text())) errors.push(message.text()) })
  await page.goto('/docs/floating-toolbar')
  const stage = page.locator('[data-demo="glass-floating-toolbar-' + name + '"]')
  await expect(stage.locator('[data-glass-toolbar-scope]')).toBeVisible()
  await expect(page.locator('#glass-critical')).toHaveCount(0)
  await stage.evaluate(el => el.scrollIntoView({ block: 'center' }))
  expect(errors).toEqual([])
  return stage
}
const button = (el: Locator, name: string) => el.getByRole('button', { name, exact: true })

test('SSR renders native triggers and the readable passage without taking focus', async ({ browser, baseURL }) => {
  const page = await browser.newPage({ baseURL, javaScriptEnabled: false })
  try {
    await page.goto('/docs/floating-toolbar')
    await expect(page.getByRole('button', { name: 'Edit Sora' })).toHaveAttribute('aria-expanded', 'false')
    await expect(page.locator('.passage')).toContainText('a silver thread')
    await expect(page.locator('[data-glass-floating-toolbar]')).toHaveCount(0)
  } finally { await page.close() }
})

test('the selected fish has its own edits, one keyboard stop and a WebGL surface', async ({ page }) => {
  const pond = await demo(page, 'pond')
  const sora = button(pond, 'Edit Sora'), momo = button(pond, 'Edit Momo')
  const bar = pond.getByRole('toolbar', { name: 'Edit fish' })
  await expect(bar).toHaveAttribute('data-glass-ready', '')
  await expect(bar.locator('button[tabindex="0"]')).toHaveCount(1)
  await sora.press('Enter')
  await expect(button(bar, 'Rotate')).toBeFocused()
  await momo.click()
  await expect(momo).toHaveAttribute('aria-controls', (await bar.getAttribute('id'))!)
  await button(bar, 'Rotate').click()
  await expect(momo.locator('svg')).toHaveAttribute('style', /rotate\(240deg\)/)
  await expect(sora.locator('svg')).toHaveAttribute('style', /rotate\(-23deg\)/)
  await sora.press('Enter')
  const rotate = button(bar, 'Rotate'), mirror = button(bar, 'Mirror'), color = button(bar, 'Change ink')
  await expect(rotate).toBeFocused()
  await expect(button(bar, 'Reset fish')).toBeDisabled()
  await page.keyboard.press('ArrowLeft')
  await expect(color).toBeFocused()
  await page.keyboard.press('ArrowLeft')
  await expect(mirror).toBeFocused()
  await page.keyboard.press('Space')
  await expect(mirror).toHaveAttribute('aria-pressed', 'true')
  await expect(button(bar, 'Reset fish')).toBeEnabled()
  await page.keyboard.press('End')
  await expect(color).toBeFocused()
  await page.keyboard.press('Home')
  await expect(rotate).toBeFocused()
  await page.keyboard.press('Escape')
  await expect(sora).toBeFocused()
  await expect(bar).toHaveCount(0)
  await sora.click()
  await expect(bar).toBeVisible()
  await pond.locator('.pond').click({ position: { x: 12, y: 12 } })
  await expect(bar).toHaveCount(0)
})

test('a backwards pointer selection survives a toolbar press and edits exactly the selected words', async ({ page }) => {
  const stage = await demo(page, 'passage')
  const bar = stage.getByRole('toolbar', { name: 'Annotate passage' })
  const range = await stage.locator('.passage span').first().evaluate(el => {
    const r = document.createRange()
    r.setStart(el.firstChild!, 3)
    r.setEnd(el.firstChild!, 13)
    return r.getBoundingClientRect().toJSON()
  })
  const y = range.y + range.height / 2
  await page.mouse.move(range.right, y)
  await page.mouse.down()
  await page.mouse.move(range.left, y, { steps: 8 })
  await expect(bar).toHaveCount(0)
  await page.mouse.up()
  await expect(bar).toBeVisible()
  const text = () => page.evaluate(() => window.getSelection()?.toString())
  expect(await text()).toBe('waited for')
  await expect(bar).toHaveAttribute('data-glass-ready', '')
  // Keep both the selection and the floating button in view. Hover's automatic
  // scroll can push the anchor offscreen while the spring is still settling.
  await expect(bar).toHaveCSS('scale', 'none')
  const mark = (await button(bar, 'Highlight').boundingBox())!
  await page.mouse.move(mark.x + mark.width / 2, mark.y + mark.height / 2)
  await page.mouse.down()
  expect(await text()).toBe('waited for')
  await page.mouse.up()
  await expect(stage.locator('.passage .highlight')).toHaveText('waited for')
  await expect(bar).toHaveCount(0)
  // The second range spans the new inline elements.
  await button(stage, 'Select passage').click()
  await expect(bar).toBeVisible()
  await page.keyboard.press('Alt+F10')
  await expect(button(bar, 'Highlight')).toBeFocused()
  await page.keyboard.press('ArrowRight')
  await page.keyboard.press('Enter')
  await expect(stage.locator('.passage .underline')).toHaveText((await stage.locator('.passage').textContent())!)
  await expect(bar).toHaveCount(0)
})

test('keyboard dismissal restores a range, outside focus and foreign selections stay outside', async ({ page }) => {
  const stage = await demo(page, 'passage')
  const select = button(stage, 'Select passage')
  const bar = stage.getByRole('toolbar')
  await select.press('Enter')
  await expect(bar).toBeVisible()
  await page.keyboard.press('Tab')
  await expect(button(bar, 'Highlight')).toBeFocused()
  await page.keyboard.press('Escape')
  await expect(select).toBeFocused()
  expect(await page.evaluate(() => window.getSelection()?.toString())).toContain('a silver thread')
  await expect(bar).toHaveCount(0)
  await select.press('Enter')
  await expect(bar).toBeVisible()
  await page.getByRole('button', { name: 'Edit Moda' }).focus()
  await expect(bar).toHaveCount(0)
  await page.locator('h1').dblclick()
  await expect(bar).toHaveCount(0)
})

test('reordering, internal scrolling and resizing keep tools anchored inside the route', async ({ page }) => {
  const stage = await demo(page, 'route')
  const stop = button(stage, 'Edit Moda')
  const bar = stage.getByRole('toolbar')
  const route = stage.locator('.itinerary')
  await stop.click()
  await expect(bar).toHaveAttribute('data-side', 'bottom')
  await button(bar, 'Move later').click()
  await expect(route.locator('.stop').nth(2)).toHaveText(/Moda/)
  await button(bar, 'Move later').click()
  await expect(route.locator('.stop').nth(3)).toHaveText(/Moda/)
  await expect(bar).toHaveAttribute('data-side', 'top')
  await route.evaluate(el => { el.scrollTop = 110 })
  await expect(bar).toHaveAttribute('data-side', 'bottom')
  await page.setViewportSize({ width: 320, height: 760 })
  await stage.evaluate(el => el.scrollIntoView({ block: 'center' }))
  await expect.poll(async () => {
    const a = (await stop.boundingBox())!, b = (await bar.boundingBox())!, d = (await route.boundingBox())!
    return Math.abs(b.y - a.y - a.height - 10) < 2 && b.x >= d.x && b.x + b.width <= d.x + d.width
  }).toBe(true)
  await button(bar, 'Visited').click()
  await expect(stage.getByRole('status')).toHaveText('2 / 6')
  await page.getByRole('button', { name: 'Select passage' }).focus()
  await expect(bar).toHaveCount(0)
})

test.describe('narrow dark touch view', () => {
  test.use({ hasTouch: true, viewport: { width: 320, height: 760 }, colorScheme: 'dark' })
  test('light glass keeps dark icons on a light card', async ({ page }) => {
    const stage = await demo(page, 'passage')
    await button(stage, 'Select passage').tap()
    const bar = stage.getByRole('toolbar')
    await expect(bar).toHaveAttribute('data-glass-ready', '')
    await expect(bar).toHaveAttribute('data-glass-tone', 'light')
    await expect.poll(() => bar.evaluate(el => {
      const sample = document.createElement('canvas').getContext('2d')!
      sample.fillStyle = getComputedStyle(el).color
      sample.fillRect(0, 0, 1, 1)
      return Math.max(...sample.getImageData(0, 0, 1, 1).data.slice(0, 3))
    })).toBeLessThan(100)
    await button(bar, 'Underline').tap()
    await expect(stage.locator('.underline')).toContainText('silver thread')
  })

  test('without WebGL the CSS bar supports taps and touch cancellation under reduced motion', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await page.addInitScript(() => {
      const original = HTMLCanvasElement.prototype.getContext
      HTMLCanvasElement.prototype.getContext = function (this: HTMLCanvasElement, ...args: Parameters<typeof original>) {
        return args[0] === 'webgl2' ? null : original.apply(this, args)
      } as typeof original
    })
    const stage = await demo(page, 'pond')
    const bar = stage.getByRole('toolbar')
    await button(stage, 'Edit Momo').tap()
    await expect(bar).toBeVisible()
    await expect(bar).not.toHaveAttribute('data-glass-ready')
    expect(await bar.evaluate(el => getComputedStyle(el).scale)).toBe('none')
    expect(await bar.evaluate(el => el.scrollWidth <= el.clientWidth && getComputedStyle(el).backgroundColor !== 'rgba(0, 0, 0, 0)')).toBe(true)
    const mirror = button(bar, 'Mirror')
    const rect = (await mirror.boundingBox())!
    const session = await page.context().newCDPSession(page)
    await session.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: rect.x + 20, y: rect.y + 20 }] })
    await session.send('Input.dispatchTouchEvent', { type: 'touchCancel', touchPoints: [] })
    await expect(mirror).toHaveAttribute('aria-pressed', 'false')
    await mirror.tap()
    await expect(mirror).toHaveAttribute('aria-pressed', 'true')
    await stage.locator('.pond').tap({ position: { x: 10, y: 10 } })
    await expect(bar).toHaveCount(0)
  })
})

const center = async (locator: Locator) => {
  const r = (await locator.boundingBox())!
  return { x: r.x + r.width / 2, y: r.y + r.height / 2 }
}

test('one live bar retargets in motion, closes visually after semantic dismissal and can reverse', async ({ page }) => {
  const stage = await demo(page, 'pond')
  const bar = stage.getByRole('toolbar')
  await expect(bar).toHaveAttribute('data-motion', 'open')
  const trace = await bar.evaluate(async el => {
    const root = el.parentElement!
    const triggers = root.querySelectorAll<HTMLButtonElement>('.koi')
    const frame = () => new Promise<void>(resolve => requestAnimationFrame(() => resolve()))
    const x = () => el.getBoundingClientRect().left
    const start = x()
    triggers[1].click()
    const forward = []
    for (let i = 0; i < 30; i++) {
      await frame()
      forward.push(x())
      if (x() > start + 30) break
    }
    const before = x()
    triggers[0].click()
    await Promise.resolve()
    const change = Math.abs(x() - before)
    const back = []
    for (let i = 0; i < 50; i++) {
      await frame()
      back.push(x())
      if (Math.abs(x() - start) < 1) break
    }
    const sameBar = el === root.querySelector('[role="toolbar"]')
    document.activeElement!.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }))
    await Promise.resolve()
    const dismissed = !root.querySelector('[role="toolbar"]') && el.hasAttribute('inert')
    const widths = []
    for (let i = 0; i < 30 && el.isConnected; i++) {
      await frame()
      widths.push(el.getBoundingClientRect().width)
    }
    return { sameBar, start, forward, change, back, dismissed, widths }
  })
  expect(trace.sameBar).toBe(true)
  expect(trace.forward.some(left => left > trace.start + 1 && left < trace.start + 150)).toBe(true)
  expect(trace.change).toBeLessThan(1)
  expect(Math.abs(trace.back.at(-1)! - trace.start)).toBeLessThan(2)
  expect(trace.dismissed).toBe(true)
  expect(trace.widths.some(width => width > 0 && width < 171)).toBe(true)
  await expect(stage.locator('[data-glass-floating-toolbar]')).toHaveCount(0)
})

test('the glass lens slides across enabled actions and cancels over a disabled item, outside or on Escape', async ({ page }) => {
  const pond = await demo(page, 'pond')
  const bar = pond.getByRole('toolbar')
  await expect(bar).toHaveAttribute('data-motion', 'open')
  const start = await center(button(bar, 'Rotate'))
  const finish = await center(button(bar, 'Mirror'))
  const disabled = await center(button(bar, 'Reset fish'))
  const lens = bar.locator('[data-glass-toolbar-lens]')
  const sora = button(pond, 'Edit Sora')
  const drag = async (p: typeof start) => {
    await page.mouse.move(start.x, start.y)
    await page.mouse.down()
    await page.mouse.move(p.x, p.y, { steps: 6 })
  }
  for (const p of [disabled, { x: finish.x, y: finish.y + 54 }]) {
    await drag(p)
    await page.mouse.up()
    await expect(button(bar, 'Reset fish')).toBeDisabled()
  }
  await drag(finish)
  await expect(lens).toHaveAttribute('data-glass-ready', '')
  await expect.poll(async () => Math.abs((await center(lens)).x - finish.x)).toBeLessThan(2)
  await expect(button(bar, 'Mirror')).toHaveAttribute('aria-pressed', 'false')
  await page.mouse.up()
  await expect(button(bar, 'Mirror')).toHaveAttribute('aria-pressed', 'true')
  await expect(sora.locator('svg')).toHaveAttribute('style', /rotate\(-23deg\)/)
  await drag(finish)
  await page.keyboard.press('Escape')
  await page.mouse.up()
  await expect(bar).toHaveCount(0)
  await sora.press('Enter')
  await expect(button(bar, 'Mirror')).toHaveAttribute('aria-pressed', 'true')
  await expect(sora.locator('svg')).toHaveAttribute('style', /rotate\(-23deg\)/)
})

test('dragging over a changed range acts on the new selection only', async ({ page }) => {
  const stage = await demo(page, 'passage')
  const bar = stage.getByRole('toolbar')
  const select = (word: string) => stage.locator('.passage span').first().evaluate((el, value) => {
    const index = el.textContent!.indexOf(value)
    window.getSelection()!.setBaseAndExtent(el.firstChild!, index, el.firstChild!, index + value.length)
  }, word)
  await select('waited')
  await expect(bar).toHaveAttribute('data-motion', 'open')
  const a = await center(bar)
  await select('pine')
  await expect.poll(async () => Math.abs((await center(bar)).x - a.x)).toBeGreaterThan(20)
  await expect(bar).toHaveAttribute('data-motion', 'open')
  const start = await center(button(bar, 'Highlight'))
  const end = await center(button(bar, 'Underline'))
  await page.mouse.move(start.x, start.y)
  await page.mouse.down()
  await page.mouse.move(end.x, end.y, { steps: 5 })
  expect(await page.evaluate(() => window.getSelection()?.toString())).toBe('pine')
  await page.mouse.up()
  await expect(stage.locator('.passage .underline')).toHaveText('pine')
  await expect(stage.locator('.passage .highlight')).toHaveCount(0)
})

test.describe('scrubbing on touch screens', () => {
  test.use({ hasTouch: true, viewport: { width: 320, height: 760 }, reducedMotion: 'reduce' })
  test('a tap and a slide each fire once, a vertical swipe and a cancelled touch never activate', async ({ page }) => {
    const stage = await demo(page, 'pond')
    const bar = stage.getByRole('toolbar')
    await expect(bar).toHaveAttribute('data-motion', 'open')
    const rotate = button(bar, 'Rotate'), mirror = button(bar, 'Mirror')
    const fish = button(stage, 'Edit Sora').locator('svg')
    await rotate.tap()
    await expect(fish).toHaveAttribute('style', /rotate\(22deg\)/)
    const a = await center(rotate), b = await center(mirror)
    const session = await page.context().newCDPSession(page)
    // Put the vertical swipe last. Real touch momentum continues after touchEnd.
    for (const end of ['cancel', 'commit', 'offstrip']) {
      await session.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [a] })
      const p = end === 'offstrip' ? { x: a.x, y: a.y - 56 } : b
      await session.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [p] })
      await session.send('Input.dispatchTouchEvent', { type: end === 'cancel' ? 'touchCancel' : 'touchEnd', touchPoints: [] })
      await expect(mirror).toHaveAttribute('aria-pressed', String(end !== 'cancel'))
      await expect(fish).toHaveAttribute('style', /rotate\(22deg\)/)
    }
  })
})
