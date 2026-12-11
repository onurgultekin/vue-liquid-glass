import { expect, test, type Page } from '@playwright/test'
import { readFileSync } from 'node:fs'
import { catalog, pages } from '../src/docs/content'
import { docsPath } from '../src/site/i18n'

const issues = new WeakMap<Page, string[]>()
const brand = { name: 'Liquid Glass', exact: true }
test.beforeEach(({ page }) => {
  const errors: string[] = []
  issues.set(page, errors)
  page.on('pageerror', error => errors.push(error.message))
  page.on('console', message => {
    if (message.type() === 'error' || /hydration.*mismatch|\[Vue warn\]/i.test(message.text())) {
      errors.push(message.text().slice(0, 230))
    }
  })
})
test.afterEach(({ page }) => { expect(issues.get(page)).toEqual([]) })

test('landing confirms via keyboard, opens component docs and reveals the actual Vue file', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/')
  await expect(page.locator('style[data-glass-style="liquid-glass"]')).toHaveCount(1)
  await expect(page.locator('style#glass-critical')).toHaveCount(0)
  await page.getByRole('slider').press('End')
  await expect(page).toHaveURL(/\/docs\/?$/)
  await page.locator('#components').getByRole('link', { name: 'Button', exact: true }).click()
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Button')
  await page.locator('#preview').getByRole('tab', { name: 'Code', exact: true }).click()
  await expect(page.locator('#preview pre')).toHaveText(readFileSync('src/docs/demos/glass-button-clear.vue', 'utf8').trimEnd())
  await page.locator('#preview').getByRole('tab', { name: 'Preview' }).click()
  await expect(page.locator('#preview').getByRole('button', { name: 'Play' })).toBeVisible()
  const footer = page.getByRole('contentinfo')
  await expect(page.getByRole('banner').getByRole('link', brand)).toHaveAttribute('href', '/')
  await expect(footer.getByRole('link', brand)).toHaveAttribute('href', '/')
  await expect(footer.getByRole('link', { name: 'Onur Gültekin', exact: true })).toHaveAttribute('href', 'https://github.com/onurgultekin')
  await footer.getByRole('link', { name: 'Türkçe' }).click()
  await expect(page).toHaveURL(/\/tr\/docs\/button\/?$/)
  await expect(page.locator('html')).toHaveAttribute('lang', 'tr')
  await expect(page.locator('#preview').getByRole('tab', { name: 'Kod', exact: true })).toBeVisible()
  await footer.getByRole('link', brand).click()
  await expect(page).toHaveURL(/\/tr\/?$/)
  await expect(page.getByRole('slider')).toBeVisible()
})

test('mobile menu, theme persistence and documentation navigation in Turkish', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce', colorScheme: 'light' })
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto('/tr/docs/tabs')
  await expect(page.locator('style[data-glass-style="liquid-glass"]')).toHaveCount(1)
  await page.getByRole('button', { name: 'Menü', exact: true }).click()
  await page.getByRole('dialog').getByRole('link', { name: 'Kurulum' }).click()
  await expect(page.getByRole('dialog')).toBeHidden()
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Kurulum')
  await page.getByRole('button', { name: 'Temayı değiştir' }).click()
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark')
  await page.reload()
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark')
  await expect(page.locator('main')).toContainText('nuxt-vue-liquid-glass/style.css')
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390)
  await page.getByRole('button', { name: 'Menü', exact: true }).click()
  await page.getByRole('dialog').getByRole('link', brand).click()
  await expect(page.getByRole('dialog')).toBeHidden()
  await expect(page).toHaveURL(/\/tr\/?$/)
})

test('source registry, Markdown and package download match the local build', async ({ page, request }) => {
  await page.goto('/docs/installation')
  const link = page.locator('main a[download]')
  if (await link.count()) {
    const pending = page.waitForEvent('download')
    await link.click()
    const download = await pending
    expect(readFileSync(await download.path())).toEqual(readFileSync('public/' + download.suggestedFilename()))
  } else {
    await expect(page.locator('main')).toContainText('npm pack')
  }
  const source = (await (await request.get('/r/button.json')).json()).files
  expect(source.find((file: { path: string }) => file.path.endsWith('/glass-button.ts')).content)
    .toEqual(readFileSync('src/components/liquid-glass/glass-button.ts', 'utf8'))
  for (const prefix of ['', '/tr']) {
    const index = await (await request.get(prefix + '/llms.txt')).text()
    for (const p of pages) expect(index).toContain(prefix + '/docs/' + p.slug + '.md')
  }
})

test('all detail pages hydrate on a narrow screen without script errors or horizontal page scroll', async ({ page }) => {
  test.setTimeout(180_000)
  await page.setViewportSize({ width: 390, height: 844 })
  await page.emulateMedia({ reducedMotion: 'reduce' })
  for (const p of catalog) {
    await test.step(p.slug, async () => {
      const response = await page.goto(docsPath(p.slug))
      expect(await response?.text()).toContain('data-demo="' + p.hero + '"')
      await expect(page.locator('style#glass-critical')).toHaveCount(0)
      await expect(page.locator('[data-demo="' + p.hero + '"]')).toBeVisible()
      await expect(page.locator('article [data-demo]')).toHaveCount(p.examples.length + 1)
      expect(await page.evaluate(() => document.documentElement.scrollWidth), p.slug).toBeLessThanOrEqual(390)
      expect(issues.get(page), p.slug).toEqual([])
    })
  }
})

test('dragging the landing slide opens the gallery with motion enabled', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await page.goto('/')
  await expect(page.locator('style[data-glass-style="liquid-glass"]')).toHaveCount(1)
  const slider = page.getByRole('slider')
  await expect(slider).toHaveAttribute('data-state', 'idle')
  await page.waitForFunction(() => !document.querySelector('[data-sweep-keep]')?.parentElement?.getAnimations().some(a => a.playState === 'running'))
  const rect = await slider.boundingBox()
  if (!rect) throw new Error('Missing landing slider')
  const y = rect.y + rect.height / 2
  await page.mouse.move(rect.x + rect.height / 2, y)
  await page.mouse.down()
  await page.mouse.move(rect.x + rect.width - 5, y, { steps: 10 })
  await page.mouse.up()
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Introduction', { timeout: 20_000 })
  await expect(page.locator('#components [data-demo="glass-button-clear"] button')).toBeVisible()
  await page.locator('#components a[href="/docs/tabs"]').click()
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Tabs')
})

test.describe('language follows the selected URL', () => {
  test.use({ locale: 'tr-TR', reducedMotion: 'reduce' })
  test('a Turkish browser opens English first and can switch languages without losing the section', async ({ page }) => {
    await page.goto('/')
    await expect(page.locator('style#glass-critical')).toHaveCount(0)
    await expect(page.locator('html')).toHaveAttribute('lang', 'en')
    await expect(page.locator('header').first()).toBeInViewport()
    await expect(page.locator('a[href*="/sponsors"], a[href*="ihh.org.tr"]')).toHaveCount(0)
    await page.goto('/docs/tabs/?sample=1#preview')
    await expect(page.locator('style#glass-critical')).toHaveCount(0)
    await expect(page.locator('html')).toHaveAttribute('lang', 'en')
    await page.locator('footer a[hreflang="tr"]').click()
    await expect(page).toHaveURL(/\/tr\/docs\/tabs\/?\?sample=1#preview$/)
    await expect(page.locator('html')).toHaveAttribute('lang', 'tr')
    await page.reload()
    await expect(page.locator('html')).toHaveAttribute('lang', 'tr')
    await expect(page.locator('style#glass-critical')).toHaveCount(0)
    await expect(page.locator('footer a[hreflang="en"]')).toHaveAttribute('href', /#preview$/)
    await page.locator('footer a[hreflang="en"]').click()
    await expect(page).toHaveURL(/\/docs\/tabs\/?\?sample=1#preview$/)
    await expect(page.locator('html')).toHaveAttribute('lang', 'en')
  })
})

test('Docs opens on hover, the highlight follows its neighbours and keyboard navigation returns to the trigger', async ({ page }) => {
  await page.goto('/docs/ai')
  await expect(page.locator('style#glass-critical')).toHaveCount(0)
  const nav = page.getByRole('navigation', { name: 'Primary' })
  const trigger = nav.getByRole('button', { name: 'Docs' })
  const highlight = nav.locator('.dock-highlight')
  const menu = page.locator('#docs-panel')
  const components = nav.getByRole('link', { name: 'Components', exact: true })
  await trigger.hover()
  await expect(menu).toBeVisible()
  await expect(highlight).toHaveCSS('opacity', '1')
  const initialX = (await highlight.boundingBox())!.x
  await components.hover()
  await expect(menu).toBeHidden()
  await expect.poll(async () => (await highlight.boundingBox())!.x).toBeGreaterThan(initialX + 30)
  await trigger.focus()
  await trigger.press('ArrowDown')
  await expect(menu.getByRole('link').first()).toBeFocused()
  await page.keyboard.press('ArrowDown')
  await expect(menu.getByRole('link').nth(1)).toBeFocused()
  await page.keyboard.press('Escape')
  await expect(trigger).toBeFocused()
  await expect(menu).toBeHidden()
  await trigger.press('ArrowRight')
  await expect(components).toBeFocused()
  await components.press('Enter')
  await expect(page).toHaveURL(/\/docs\/?$/)
})

test('a live example keeps its selection when opening and closing the Vue code', async ({ page }) => {
  await page.goto('/docs/tabs')
  await expect(page.locator('style#glass-critical')).toHaveCount(0)
  const preview = page.locator('#preview')
  const month = preview.getByRole('radio', { name: 'Month' })
  await month.click()
  await expect(month).toBeChecked()
  await preview.getByRole('tab', { name: 'Preview' }).press('ArrowRight')
  await expect(preview.locator('pre')).toContainText('<GlassTabs')
  await page.keyboard.press('ArrowLeft')
  await expect(month).toBeChecked()
})

test('desktop table of contents tracks scrolling, including with reduced motion', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 960 })
  await page.goto('/docs/tabs')
  await expect(page.locator('style#glass-critical')).toHaveCount(0)
  const list = page.getByRole('navigation', { name: 'On this page' })
  const marker = list.locator('span[aria-hidden]')
  const installation = list.getByRole('link', { name: 'Installation' })
  await expect(marker).toBeVisible()
  await expect(list.locator('[aria-current="location"]')).toHaveText('Preview')
  const y = (await marker.boundingBox())!.y
  await installation.click()
  await expect(installation).toHaveAttribute('aria-current', 'location')
  await expect.poll(async () => (await marker.boundingBox())!.y).toBeGreaterThan(y)
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await expect(marker).toHaveCSS('transition-property', 'none')
  await page.locator('#api').evaluate(el => el.scrollIntoView())
  await expect(list.getByRole('link', { name: 'API' })).toHaveAttribute('aria-current', 'location')
})
