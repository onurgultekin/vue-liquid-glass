import { expect, webkit } from '@playwright/test'

// Optional WebKit smoke test. Run against a local static build with Playwright WebKit installed.
const baseURL = process.env.PLAYWRIGHT_BASE_URL || 'http://127.0.0.1:3434'
const browser = await webkit.launch()
try {
  const page = await browser.newPage({
    baseURL, isMobile: true, hasTouch: true, viewport: { width: 390, height: 844 }, deviceScaleFactor: 2,
    reducedMotion: 'reduce',
  })
  page.setDefaultTimeout(10000)
  const errors = []
  page.on('pageerror', error => errors.push(error.message))
  page.on('console', entry => {
    if (/hydration.*mismatch|Unhandled error during execution/i.test(entry.text())) errors.push(entry.text().slice(0, 240))
  })
  const example = id => page.locator('[data-demo="glass-' + id + '"]')
  const button = (scope, name) => scope.getByRole('button', { name, exact: true })
  const loaded = new Set()
  async function visit(slug, demo = slug + '-basic', style = 'liquid-glass') {
    const url = new URL('/docs/' + slug, baseURL).href
    const response = await page.goto(url)
    expect(response.url()).toBe(url)
    // WebKit can report a 304 when the second viewport revalidates a page.
    // Require a successful navigation and a hydrated demo before trusting its cache.
    const revalidated = response.status() === 304 && loaded.has(url)
    expect(response.ok() || revalidated, slug + ' at ' + page.viewportSize().width + 'px returned HTTP ' + response.status()).toBe(true)
    const stage = example(demo)
    await expect(stage).toBeVisible()
    await expect(page.locator('#glass-critical')).toHaveCount(0)
    await expect(page.locator('style[data-glass-style="' + style + '"]')).toHaveCount(1)
    await checkBounds(slug)
    loaded.add(url)
    return stage
  }
  async function checkBounds(slug) {
    // Background grids deliberately bleed past the stage. Check usable controls.
    const controls = page.locator('article [data-demo] :is(button, a, input, [role="progressbar"], [role="toolbar"], [data-glass-magnifier])')
    await expect.poll(() => controls.evaluateAll(nodes => nodes.flatMap(control => {
      const box = control.getBoundingClientRect()
      const stage = control.closest('[data-demo]')
      const bounds = stage.getBoundingClientRect()
      return box.width > 1 && (box.left < bounds.left - 1 || box.right > bounds.right + 1)
        ? [stage.dataset.demo + ' ' + (control.getAttribute('aria-label') || control.tagName)] : []
    })), { message: slug + ' controls clipped' }).toEqual([])
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(page.viewportSize().width)
  }
  const input = await visit('input')
  const submit = input.getByRole('button', { name: 'Subscribe' })
  await submit.tap()
  await expect(input.getByRole('textbox')).toBeFocused()
  await expect(input.locator('[aria-hidden="true"]').getByText('Enter your email address.').first()).toBeVisible()
  await input.getByRole('textbox').fill('name@example.org')
  await submit.tap()
  await expect(input.getByRole('button', { name: 'Subscribed' })).toBeVisible()

  const dialog = await visit('dialog')
  await dialog.getByRole('button', { name: 'Spring launch' }).tap()
  const sheet = page.getByRole('dialog', { name: 'Rename Board' })
  await expect(sheet).toBeVisible()
  await sheet.getByRole('button', { name: 'Cancel' }).tap()
  await expect(sheet).toBeHidden()

  const menu = await visit('menu')
  const more = menu.getByRole('button', { name: 'More' })
  await more.tap()
  await page.getByRole('menuitem', { name: 'Move to' }).tap()
  await page.getByRole('menuitem', { name: 'Favourites' }).tap()
  await expect(more).toHaveAttribute('aria-expanded', 'false')
  await expect(page.getByRole('menu')).toHaveCount(0)
  await more.tap()
  await page.getByRole('menuitem', { name: 'Download' }).tap()
  await expect(more).toHaveAttribute('aria-expanded', 'false')

  const trail = await visit('bottom-sheet', 'bottom-sheet-trail')
  const drawer = page.getByRole('dialog')
  async function atHeight(fraction) {
    await expect(drawer).toHaveAttribute('data-snap-point', String(fraction))
    await expect(drawer).not.toHaveAttribute('data-starting-style')
    // The footer follows the visible fraction, even while the sheet is opening.
    await expect.poll(() => drawer.evaluate((el, fraction) => {
      const visible = innerHeight - el.getBoundingClientRect().top
      const footer = el.querySelector('[data-glass-sheet-scroll]').nextElementSibling
      return Math.max(Math.abs(visible - innerHeight * fraction), Math.abs(footer.getBoundingClientRect().bottom - innerHeight))
    }, fraction)).toBeLessThan(2)
  }
  await trail.getByRole('button').tap()
  // A locator tap waits for a stable box, masking a WebKit bug where a moving
  // footer could turn a quick press into a backdrop dismissal. Tap the first
  // frame in which WebKit reports the Save action as the actual touch target.
  const savePoint = await page.waitForFunction(() => {
    const save = document.querySelector('[data-glass-sheet-scroll] + * button')
    if (!save) return false
    const box = save.getBoundingClientRect()
    const x = Math.round(box.left + box.width / 2)
    const y = Math.round(box.top + box.height / 2)
    return save.contains(document.elementFromPoint(x, y)) && { x, y }
  })
  const { x, y } = await savePoint.jsonValue()
  await page.touchscreen.tap(x, y)
  await expect(drawer).toBeHidden()
  await expect(trail.getByRole('button')).toContainText('Saved')
  await trail.getByRole('button').tap()
  await atHeight(0.52)
  await button(drawer, 'Remove from saved').tap()
  await expect(drawer).toBeHidden()
  await expect(trail.getByRole('button')).toContainText('View trail')
  const queue = example('bottom-sheet-queue')
  await queue.getByRole('button').tap()
  await atHeight(0.6)
  await button(drawer, 'Large').tap()
  await atHeight(0.94)
  await button(drawer, 'Doors Open').tap()
  await button(drawer, 'Close').tap()
  await expect(drawer).toBeHidden()
  await expect(queue).toContainText('Doors Open')
  await example('bottom-sheet-rsvp').getByRole('button').tap()
  await expect(drawer.getByRole('textbox')).toBeVisible()
  await button(drawer, 'Close').tap()
  await expect(drawer).toBeHidden()

  const navbar = await visit('navbar')
  const islands = button(navbar, 'Choose island')
  await islands.tap()
  await navbar.getByRole('link', { name: 'Capri' }).tap()
  await expect(islands).toHaveAttribute('aria-expanded', 'false')
  await expect(button(navbar, 'Save Capri')).toBeVisible()
  const records = example('navbar-records')
  await button(records, 'Filter records').tap()
  await button(records, 'Favorites').tap()
  await expect(button(records, 'Favorite Cherry Sun')).toHaveCount(0)
  const larger = button(example('navbar-reader'), 'Larger type')
  await larger.tap()
  await expect(larger).toHaveAttribute('aria-pressed', 'true')

  const coast = await visit('dock', 'dock-coast')
  const island = button(coast, 'Island')
  const beach = example('dock-links').getByRole('link', { name: 'Beach' })
  const liked = button(example('dock-compact'), 'Liked')
  for (const destination of [island, beach, liked]) {
    await destination.tap()
    await expect(destination).toHaveAttribute('aria-current', 'page')
  }

  const print = await visit('tooltip', 'tooltip-print')
  const hint = page.getByRole('tooltip').and(page.locator('[data-open]'))
  await button(print, 'Colours').tap()
  await expect(print).toContainText('Lagoon')
  await expect(hint).toHaveCount(0)
  const info = button(example('tooltip-storage'), 'About storage')
  await info.tap()
  await expect(hint).toContainText('30 days')
  await info.tap()
  await expect(hint).toHaveCount(0)
  const favourite = button(example('tooltip-collection'), 'Favourite')
  await favourite.tap()
  await expect(favourite).toHaveAttribute('aria-pressed', 'true')

  const transfer = await visit('progress', 'progress-transfer')
  await button(transfer, 'Reset download').tap()
  await expect(transfer.getByRole('progressbar')).toHaveAttribute('aria-valuenow', '0')
  const activity = example('progress-activity')
  await button(activity, 'Add five minutes').tap()
  await expect(activity.getByRole('progressbar')).toHaveAttribute('aria-valuenow', '37')
  const sync = example('progress-sync')
  await button(sync, 'Finish sync').tap()
  await expect(sync.locator('[data-state="complete"][aria-valuenow="100"]')).toHaveCount(2)

  const stickers = await visit('fab', 'fab-stickers')
  const add = button(stickers, 'Add sticker')
  // WebKit can keep focus on the previous control after a tap. Send Escape to the
  // actual active element rather than using locator.press(), which refocuses it.
  await button(stickers, 'Undo sticker').focus()
  await add.tap()
  await expect(add).toHaveAttribute('aria-expanded', 'true')
  await expect(add).toBeFocused()
  await page.keyboard.press('Escape')
  await expect(add).toHaveAttribute('aria-expanded', 'false')
  await expect(add).toBeFocused()
  await add.tap()
  await button(stickers, 'Heart').tap()
  await expect(stickers.getByRole('status')).toHaveText('4 / 6 stickers')
  const poster = example('fab-print')
  const edit = button(poster, 'Edit print')
  await expect(edit).toHaveAttribute('aria-expanded', 'false')
  await edit.tap()
  await button(poster, 'Rotate print').tap()
  await expect(poster.getByRole('status')).toContainText('90°')
  const bakery = example('fab-bakery')
  const order = button(bakery, 'Add to order')
  await order.click()
  await expect(order).toBeFocused()
  await page.keyboard.press('ArrowDown')
  await expect(button(bakery, 'Coffee')).toBeFocused()
  await page.keyboard.press('Escape')
  await expect(order).toHaveAttribute('aria-expanded', 'false')
  await expect(order).toBeFocused()
  await order.tap()
  await expect(button(bakery, 'Croissant')).toBeDisabled()
  await button(bakery, 'Coffee').tap()
  await expect(bakery.getByRole('status')).toHaveText('Total $11')

  for (const width of [390, 320]) {
    await page.setViewportSize({ width, height: 844 })

    const flight = await visit('dynamic-island', 'dynamic-island-flight')
    const player = flight.locator('[data-glass-island]')
    const header = player.locator('button[aria-expanded]')
    // Reduced motion keeps the phone compact until the first tap.
    await expect(header).toHaveAttribute('aria-expanded', 'false')
    await header.tap()
    await expect(header).toHaveAttribute('aria-expanded', 'true')
    await button(player, 'Pause').tap()
    await expect(button(player, 'Play')).toBeVisible()
    await button(player, 'Next track').tap()
    await expect(header).toHaveAccessibleName('Soft Focus, August Isle')
    const save = button(player, 'Save track')
    await save.tap()
    await expect(save).toHaveAttribute('aria-pressed', 'true')
    await checkBounds('expanded music')
    await button(flight, 'Call').tap()
    await button(player, 'Answer').tap()
    await expect(header).toHaveAccessibleName('Alex Rowe, Connected')
    await button(player, 'End call').tap()
    await expect(player).toHaveAttribute('data-glass-island', 'idle')
    // Tapping the phone also collapses the other disclosures.
    const call = example('dynamic-island-call')
    await button(call, 'Alex Rowe, Incoming call').tap()
    await button(call, 'Answer').tap()
    await button(call, 'Mute').tap()
    await expect(call.getByRole('status')).toHaveText('Alex Rowe, Muted')
    const sync = example('dynamic-island-transfer')
    await button(sync, 'Pause audio').tap()
    await expect(button(sync, 'Resume audio')).toBeVisible()
    await sync.getByRole('slider').tap()
    await expect(sync.getByRole('progressbar')).toHaveAttribute('aria-valuenow', /^(49|50|51)$/)
    await button(sync, 'Reset sync').tap()
    await expect(sync.getByRole('progressbar')).not.toHaveAttribute('aria-valuenow')

    const pond = await visit('floating-toolbar', 'floating-toolbar-pond')
    const momo = button(pond, 'Edit Momo')
    await momo.tap()
    await expect(momo).toHaveAttribute('aria-expanded', 'true')
    const mirror = button(pond.getByRole('toolbar'), 'Mirror')
    await mirror.tap()
    await expect(mirror).toHaveAttribute('aria-pressed', 'true')
    await expect(momo.locator('svg')).toHaveAttribute('style', /scaleX\(-1\)/)
    await checkBounds('fish toolbar')
    const passage = example('floating-toolbar-passage')
    await button(passage, 'Select passage').tap()
    await checkBounds('passage toolbar')
    await button(passage, 'Underline').tap()
    await expect(passage.locator('.passage .underline')).toHaveText(await passage.locator('.passage').textContent())
    await expect(passage.getByRole('toolbar')).toHaveCount(0)
    const route = example('floating-toolbar-route')
    await button(route, 'Edit Moda').tap()
    await button(route, 'Visited').tap()
    await expect(route.getByRole('status')).toHaveText('2 / 6')
    await checkBounds('route toolbar')

    const radio = await visit('media-player', 'media-player-radio')
    await button(radio, 'Next track').tap()
    await expect(radio).toContainText('Glass Tides')
    await expect(radio.locator('audio')).toHaveJSProperty('paused', true)
    const queue = example('media-player-queue')
    await queue.getByRole('button', { name: /^Tangerine/ }).tap()
    await expect(queue.getByRole('group', { name: 'Studio queue' })).toContainText('Tangerine')
    const sleep = example('media-player-sleep')
    await sleep.getByRole('button', { name: /Expand player/ }).tap()
    await expect(sleep.getByRole('slider')).toBeVisible()
    await button(sleep, 'Repeat sound').tap()
    await expect(button(sleep, 'Repeat sound')).toHaveAttribute('aria-pressed', 'true')
    await checkBounds('expanded player')

    const metro = await visit('magnifier', 'magnifier-metro', 'glass-magnifier')
    await button(metro, 'Zoom in').tap()
    await expect(metro.locator('output')).toHaveText('2.5×')
    const italic = example('magnifier-proof').getByRole('button', { name: /Italic/ })
    await italic.tap()
    await expect(italic).toHaveAttribute('aria-pressed', 'true')
    const sky = example('magnifier-sky')
    const chart = sky.locator('[data-glass-magnifier]')
    await chart.evaluate(el => el.scrollIntoView({ block: 'center' }))
    // WebKit delivers down and up within one tap. Observe the lens on down
    // before checking that lifting the finger hides it again.
    const touch = await chart.evaluateHandle(el => {
      const state = {}
      el.addEventListener('pointerdown', event => {
        state.type = event.pointerType
        state.visible = !el.querySelector('[data-magnifier-lens]').hidden
      }, { once: true })
      return state
    })
    await chart.tap()
    expect(await touch.jsonValue()).toEqual({ type: 'touch', visible: true })
    await touch.dispose()
    await expect(chart.locator('[data-magnifier-lens]')).toBeHidden()
    await button(sky, 'Labels').tap()
    await expect(button(sky, 'Labels')).toHaveAttribute('aria-pressed', 'false')

    const journal = await visit('pull-to-refresh', 'pull-to-refresh-journal')
    const bookmark = button(journal, 'Save Lago di Braies')
    await bookmark.tap()
    await button(journal, 'Refresh').tap()
    await expect(journal.locator('h4').first()).toHaveText('Mount Rainier')
    await expect(bookmark).toHaveAttribute('aria-pressed', 'true')
    const trains = example('pull-to-refresh-trains')
    await trains.getByRole('checkbox').tap()
    await expect(trains.locator('[data-pull-button]')).toBeDisabled()
    const parcel = example('pull-to-refresh-parcel')
    await button(parcel, 'Refresh').tap()
    await button(parcel, 'Retry tracking').tap()
    await expect(parcel.getByRole('heading', { name: 'Out for delivery' })).toBeVisible()

    const pin = await visit('number-pad', 'number-pad-pin')
    for (const digit of '0216') await button(pin, digit).tap()
    await expect(pin.locator('output')).toHaveText('4 of 4 digits')
    await button(pin, 'Enter cabin').tap()
    await expect(pin).toContainText('Welcome in')
    const amount = example('number-pad-amount')
    await button(amount, '0').tap()
    await expect(amount.locator('output')).toHaveText('€12,50')
    await button(amount, 'Count stems').tap()
    await expect(amount).toContainText('5 stems')
    const tempo = example('number-pad-tempo')
    await button(tempo, 'Start beat').tap()
    await expect(tempo).toContainText('Playing')
    await button(tempo, 'Stop beat').tap()
    await expect(button(tempo, 'Clear tempo')).toBeVisible()
  }
  await page.setViewportSize({ width: 390, height: 844 })

  await page.addInitScript(() => {
    const original = HTMLCanvasElement.prototype.getContext
    HTMLCanvasElement.prototype.getContext = function (kind, ...args) {
      return kind.startsWith('webgl') ? null : Reflect.apply(original, this, [kind, ...args])
    }
  })
  const select = await visit('select')
  const trigger = select.locator('button[aria-expanded]')
  await trigger.tap()
  await expect(page.locator('[data-glass-popup][data-glass-off]')).toBeVisible()
  await page.getByRole('option', { name: 'Express' }).tap()
  await expect(trigger).toContainText('Express')
  expect(errors).toEqual([])
  console.log('Mobile WebKit passed input, dialog, nested menu, bottom sheet, navbar, dock, tooltip, progress, FAB, dynamic island, floating toolbar, media player, magnifier, pull to refresh, number pad, select fallback, touch and hydration checks.')
} finally {
  await browser.close()
}
