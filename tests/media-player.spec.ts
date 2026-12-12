import { expect, test, type Locator, type Page } from '@playwright/test'

const radio = (page: Page) => page.getByRole('group', { name: 'Coastal radio' })
const queue = (page: Page) => page.getByRole('group', { name: 'Studio queue' })
const night = (page: Page) => page.getByRole('group', { name: 'Night sounds' })
const button = (el: Locator, name: string | RegExp) => el.getByRole('button', { name, exact: typeof name === 'string' })
const audio = (el: Locator) => el.locator('audio')
const time = (el: Locator) => audio(el).evaluate((node: HTMLAudioElement) => node.currentTime)
const slider = (el: Locator) => el.getByRole('slider', { name: 'Playback position' })
const art = (el: Locator) => el.locator('[data-media-art]')

async function visit(page: Page) {
  const errors: string[] = []
  page.on('pageerror', error => errors.push(error.message))
  page.on('console', message => {
    if (/hydration.*mismatch|\[Vue warn\]/i.test(message.text())) errors.push(message.text())
  })
  await page.goto('docs/media-player/')
  await expect(page.locator('[data-glass-media-player]')).toHaveCount(3)
  await expect(page.locator('style[data-glass-style=glass-media-player]')).toHaveCount(1)
  await expect(button(radio(page), 'Play')).toBeEnabled()
  return errors
}

test('SSR includes titles, cover artwork and labelled controls without any autoplay', async ({ browser, baseURL }) => {
  const page = await browser.newPage({ baseURL, javaScriptEnabled: false })
  try {
    await page.goto('docs/media-player/')
    const player = radio(page)
    await expect(player).toContainText('Afterglow')
    await expect(art(player).locator('img')).toBeVisible()
    await expect(button(player, /Collapse player/)).toHaveAttribute('aria-expanded', 'true')
    await expect(slider(player)).toBeDisabled()
    await expect(page.locator('audio[autoplay]')).toHaveCount(0)
    await expect(queue(page)).toHaveAttribute('data-expanded', 'false')
    await expect(slider(queue(page))).toHaveCount(0)
  } finally {
    await page.close()
  }
})

test('changing songs samples new pixels from each cover and tints the actual WebGL surface', async ({ page }) => {
  const errors = await visit(page)
  const player = radio(page)
  await expect(player).toHaveAttribute('data-glass-ready', '')
  const pixels = () => player.locator('canvas').evaluate((el: HTMLCanvasElement) => {
    const sample = el.getContext('2d')!.getImageData(el.width / 2, el.height / 2, 1, 1).data
    return sample[3] === 255 ? sample[0] - sample[2] : 0
  })
  const redMinusBlue = async () => {
    const hex = await player.getAttribute('data-accent')
    return hex ? parseInt(hex.slice(1, 3), 16) - parseInt(hex.slice(-2), 16) : 0
  }
  await expect.poll(redMinusBlue).toBeGreaterThan(60)
  await expect.poll(pixels).toBeGreaterThan(10)
  await button(player, 'Next track').click()
  await expect(player).toContainText('Glass Tides')
  await expect.poll(redMinusBlue).toBeLessThan(-60)
  await expect.poll(pixels).toBeLessThan(-10)
  await expect(audio(player)).toHaveJSProperty('paused', true)
  await button(player, 'Previous track').press('Space')
  await expect.poll(redMinusBlue).toBeGreaterThan(60)
  expect(errors).toEqual([])
})

test('real playback survives collapse, keyboard scrubbing and an automatic track change, then stops at the end', async ({ page }) => {
  const errors = await visit(page)
  const player = radio(page)
  const seek = slider(player)
  await expect(audio(player)).toHaveJSProperty('paused', true)
  await expect(audio(player)).toHaveJSProperty('volume', .45)
  await expect(seek).toHaveAttribute('max', '16')
  await seek.press('ArrowRight')
  await expect.poll(() => time(player)).toBeCloseTo(1)
  await seek.press('Home')
  await expect.poll(() => time(player)).toBeCloseTo(0)
  const box = (await seek.boundingBox())!
  await page.mouse.move(box.x + 5, box.y + 16)
  await page.mouse.down()
  await page.mouse.move(box.x + box.width / 2, box.y + 16, { steps: 8 })
  await page.mouse.up()
  await expect.poll(async () => Math.abs(await time(player) - 8)).toBeLessThan(.2)
  await button(player, 'Play').press('Enter')
  await expect.poll(() => time(player)).toBeGreaterThan(8.35)
  await seek.press('Escape')
  await expect(button(player, /Expand player/)).toBeFocused()
  await expect(seek).toHaveCount(0)
  await expect(player).toHaveCSS('height', '72px')
  const elapsed = await time(player)
  await expect.poll(() => time(player)).toBeGreaterThan(elapsed + .2)
  await button(player, 'Pause').click()
  await expect(audio(player)).toHaveJSProperty('paused', true)
  await button(player, /Expand player/).press('Space')
  await expect(player).toHaveCSS('height', '428px')
  await seek.press('End')
  await seek.press('ArrowLeft')
  await button(player, 'Play').click()
  await expect(player).toContainText('Glass Tides')
  await expect.poll(() => time(player)).toBeGreaterThan(.1)
  await expect(audio(player)).toHaveJSProperty('paused', false)
  await button(player, 'Next track').click()
  await expect(player).toContainText('Violet Bay')
  await expect(seek).toBeEnabled()
  await expect(audio(player)).toHaveJSProperty('paused', false)
  await seek.press('End')
  await expect(audio(player)).toHaveJSProperty('ended', true)
  await expect(button(player, 'Play')).toBeVisible()
  expect(errors).toEqual([])
})

test('interrupting the motion keeps the same sleeve, and a shared index updates both controls', async ({ page }) => {
  const errors = await visit(page)
  const player = queue(page)
  await player.scrollIntoViewIfNeeded()
  await page.getByRole('button', { name: /Tangerine/ }).click()
  await expect(player).toContainText('Tangerine')
  const image = await art(player).locator('img').elementHandle()
  const width = () => art(player).evaluate(el => el.getBoundingClientRect().width)
  const start = await width()
  await button(player, /Expand player/).press('Space')
  await expect.poll(width, { intervals: [16] }).toBeGreaterThan(start + 5)
  await button(player, /Collapse player/).press('Enter')
  await expect(player).toHaveCSS('height', '72px')
  expect(await image?.evaluate(el => el.isConnected)).toBe(true)
  await button(player, /Expand player/).click()
  await expect.poll(width).toBeGreaterThan(start * 2)
  await button(player, 'Next track').click()
  await expect(page.getByRole('button', { name: /^Intervals/ })).toHaveAttribute('aria-pressed', 'true')
  await expect(audio(player)).toHaveJSProperty('paused', true)
  expect(errors).toEqual([])
})

test('touch, a single track and the dark CSS fallback work with reduced motion at narrow widths', async ({ browser, baseURL }) => {
  const page = await browser.newPage({ baseURL, hasTouch: true, isMobile: true, viewport: { width: 320, height: 780 }, colorScheme: 'dark', reducedMotion: 'reduce' })
  try {
    await page.addInitScript(() => {
      const original = HTMLCanvasElement.prototype.getContext
      HTMLCanvasElement.prototype.getContext = function (this: HTMLCanvasElement, type: string, ...args: unknown[]) {
        return type === 'webgl2' ? null : Reflect.apply(original, this, [type, ...args])
      } as typeof original
    })
    const errors = await visit(page)
    const player = night(page)
    await player.scrollIntoViewIfNeeded()
    await expect(player).not.toHaveAttribute('data-glass-ready')
    await expect(player).toHaveCSS('backdrop-filter', /blur/)
    await expect(art(player)).toHaveCSS('transition-duration', '0s')
    await art(player).tap()
    await expect(player).toHaveAttribute('data-expanded', 'true')
    await button(player, 'Forward 10 seconds').tap()
    await expect.poll(() => time(player)).toBeCloseTo(10)
    await slider(player).tap({ position: { x: 58, y: 16 } })
    await expect.poll(() => time(player)).toBeLessThan(9)
    await page.getByRole('button', { name: 'Repeat sound' }).tap()
    await slider(player).press('End')
    await slider(player).press('ArrowLeft')
    await button(player, 'Play').tap()
    await expect.poll(() => time(player)).toBeLessThan(3)
    await expect(audio(player)).toHaveJSProperty('paused', false)
    await button(player, 'Pause').tap()
    await art(player).tap()
    await expect(player).toHaveCSS('height', '72px')
    for (const demo of await page.locator('[data-demo^="glass-media-player-"]').all()) {
      expect(await demo.evaluate(el => el.scrollWidth <= el.clientWidth)).toBe(true)
    }
    expect(errors).toEqual([])
  } finally {
    await page.close()
  }
})

test('denied canvas reads preserve the image, and a blocked play request can be retried', async ({ page }) => {
  await page.addInitScript(() => {
    const original = CanvasRenderingContext2D.prototype.getImageData
    CanvasRenderingContext2D.prototype.getImageData = function (x, y, w, h, settings) {
      if (w === 32 && h === 32) throw new DOMException('No access', 'SecurityError')
      return original.call(this, x, y, w, h, settings)
    }
    const play = HTMLMediaElement.prototype.play
    HTMLMediaElement.prototype.play = function () {
      HTMLMediaElement.prototype.play = play
      return Promise.reject(new DOMException('Blocked', 'NotAllowedError'))
    }
  })
  const errors = await visit(page)
  const player = radio(page)
  await expect(art(player).locator('img')).toBeVisible()
  await expect(player).not.toHaveAttribute('data-accent')
  await button(player, 'Play').click()
  await expect(player).toContainText('Unable to play')
  await button(player, 'Retry').click()
  await expect.poll(() => time(player)).toBeGreaterThan(.2)
  await button(player, 'Pause').click()
  await expect(player).toContainText('Alba Santos')
  expect(errors).toEqual([])
})

test('queue entries sharing one URL restart the track and keep the seek range', async ({ page }) => {
  await page.addInitScript(() => {
    const create = URL.createObjectURL.bind(URL)
    let firstAudio = ''
    URL.createObjectURL = blob => {
      if (blob instanceof Blob && blob.type === 'audio/wav') return firstAudio ||= create(blob)
      return create(blob)
    }
  })
  const errors = await visit(page)
  const player = radio(page)
  await expect(slider(player)).toBeEnabled()
  const end = await slider(player).getAttribute('max')
  await slider(player).press('PageUp')
  await expect.poll(() => time(player)).toBeCloseTo(10)
  await button(player, 'Next track').click()
  await expect(player).toContainText('Glass Tides')
  await expect.poll(() => time(player)).toBeCloseTo(0)
  await expect(slider(player)).toHaveAttribute('max', end!)
  await expect(slider(player)).toBeEnabled()
  expect(errors).toEqual([])
})

test('a loaded track with no seekable range keeps playing, then recovers on progress', async ({ page }) => {
  const errors = await visit(page)
  const player = night(page)
  const media = audio(player)
  await button(player, /Expand player/).click()
  const seek = slider(player)
  const forward = button(player, 'Forward 10 seconds')
  const back = button(player, 'Back 10 seconds')
  await expect(seek).toBeEnabled()
  await media.evaluate(el => {
    // Simulate a server that supplied the whole file but no byte ranges.
    Object.defineProperty(el, 'seekable', { configurable: true, value: { length: 0 } })
    el.dispatchEvent(new Event('progress'))
  })
  await expect(seek).toHaveAttribute('max', '16')
  await expect(seek).toBeDisabled()
  await expect(forward).toBeDisabled()
  await expect(back).toBeDisabled()
  await button(player, 'Play').click()
  await expect.poll(() => time(player)).toBeGreaterThan(1)
  await expect(seek).toHaveAttribute('aria-valuetext', /0:0[1-9] \/ 0:16/)
  await button(player, 'Pause').click()
  const paused = await time(player)
  // A late scrub event should still check the current native ranges.
  await seek.evaluate((el: HTMLInputElement) => {
    el.value = '10'
    el.dispatchEvent(new Event('input'))
  })
  expect(await time(player)).toBeCloseTo(paused)
  expect(Number(await seek.inputValue())).toBeCloseTo(paused)
  await media.evaluate(el => {
    Reflect.deleteProperty(el, 'seekable')
    el.dispatchEvent(new Event('progress'))
  })
  await expect(seek).toBeEnabled()
  await expect(back).toBeEnabled()
  await forward.click()
  await expect.poll(() => time(player)).toBeCloseTo(paused + 10)
  expect(errors).toEqual([])
})

test('a zero-width seek range leaves queue controls available and a later time update re-enables seeking', async ({ page }) => {
  const errors = await visit(page)
  const player = radio(page)
  const media = audio(player)
  const seek = slider(player)
  await expect(seek).toBeEnabled()
  await media.evaluate(el => {
    Object.defineProperty(el, 'seekable', {
      configurable: true, value: { length: 1, start: () => 0, end: () => 0 },
    })
    el.dispatchEvent(new Event('loadedmetadata'))
  })
  await expect(seek).toBeDisabled()
  await expect(button(player, 'Previous track')).toBeEnabled()
  await button(player, 'Next track').click()
  await expect(player).toContainText('Glass Tides')
  await expect(seek).toHaveAttribute('max', '16')
  await expect(seek).toBeDisabled()
  await media.evaluate(el => {
    Reflect.deleteProperty(el, 'seekable')
    el.dispatchEvent(new Event('timeupdate'))
  })
  await expect(seek).toBeEnabled()
  await seek.press('PageUp')
  await expect.poll(() => time(player)).toBeCloseTo(10)
  expect(errors).toEqual([])
})
