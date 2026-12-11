import { expect, test, type Page } from '@playwright/test'
import { readFileSync } from 'node:fs'
import { catalog, pages } from '../src/docs/content'
import { docsPath } from '../src/site/i18n'

const issues = new WeakMap<Page, string[]>()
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
  await page.locator('#preview').getByRole('button', { name: 'Code', exact: true }).click()
  await expect(page.locator('#preview pre')).toHaveText(readFileSync('src/docs/demos/glass-button-clear.vue', 'utf8').trimEnd())
  await page.locator('#preview').getByRole('button', { name: 'Preview' }).click()
  await expect(page.locator('#preview').getByRole('button', { name: 'Play' })).toBeVisible()
  await page.locator('footer').getByRole('link', { name: 'Türkçe' }).click()
  await expect(page).toHaveURL(/\/tr\/docs\/button\/?$/)
  await expect(page.locator('html')).toHaveAttribute('lang', 'tr')
  await expect(page.locator('#preview').getByRole('button', { name: 'Kod', exact: true })).toBeVisible()
})

test('mobile menu, theme persistence and documentation navigation in Turkish', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce', colorScheme: 'light' })
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto('/tr/docs/tabs')
  await expect(page.locator('style[data-glass-style="liquid-glass"]')).toHaveCount(1)
  await page.getByRole('button', { name: 'Menü', exact: true }).click()
  await page.getByRole('dialog').getByRole('link', { name: 'Kurulum' }).click()
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Kurulum')
  await page.getByRole('button', { name: 'Temayı değiştir' }).click()
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark')
  await page.reload()
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark')
  await expect(page.locator('main')).toContainText('nuxt-vue-liquid-glass/style.css')
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390)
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
