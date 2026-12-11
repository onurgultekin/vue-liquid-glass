// Local static build: NUXT_APP_BASE_URL=/vue-liquid-glass/ npm run generate && node tests/pages.mjs
// Published site: node tests/pages.mjs https://onurgultekin.github.io/vue-liquid-glass/
import { createHash } from 'node:crypto'
import { createServer } from 'node:http'
import { readFile, stat } from 'node:fs/promises'
import { extname, resolve, sep } from 'node:path'
import { fileURLToPath } from 'node:url'
import { gunzipSync } from 'node:zlib'
import { chromium, expect as assertion } from '@playwright/test'

const expect = assertion.configure({ timeout: 15000 })
const root = fileURLToPath(new URL('../.output/public', import.meta.url))
const pkg = JSON.parse(await readFile(new URL('../package.json', import.meta.url), 'utf8'))
const archive = pkg.name + '-' + pkg.version + '.tgz'
const media = {
  '.html': 'text/html', '.css': 'text/css', '.js': 'text/javascript', '.mjs': 'text/javascript',
  '.json': 'application/json', '.svg': 'image/svg+xml', '.ico': 'image/x-icon', '.woff2': 'font/woff2',
  '.png': 'image/png', '.md': 'text/markdown; charset=utf-8', '.txt': 'text/plain; charset=utf-8', '.tgz': 'application/gzip',
}

// Match project Pages: directory index files, slash redirects and real 404s. No SPA fallback.
async function startPreview(prefix) {
  await stat(resolve(root, 'index.html'))
  const notFound = await readFile(resolve(root, '404.html'))
  const server = createServer(async (request, response) => {
    const missing = () => response.writeHead(404, { 'Content-Type': 'text/html' }).end(notFound)
    try {
      const { pathname, search } = new URL(request.url, 'http://localhost')
      if (!pathname.startsWith(prefix)) return missing()
      let path = resolve(root, decodeURIComponent(pathname.slice(prefix.length)))
      if (path !== root && !path.startsWith(root + sep)) return missing()
      if ((await stat(path)).isDirectory()) {
        if (!pathname.endsWith('/')) return response.writeHead(301, { Location: pathname + '/' + search }).end()
        path = resolve(path, 'index.html')
      }
      const body = await readFile(path)
      response.writeHead(200, { 'Content-Type': media[extname(path)] || 'application/octet-stream' }).end(body)
    } catch {
      missing()
    }
  })
  await new Promise((done, fail) => server.once('error', fail).listen(0, '127.0.0.1', done))
  return server
}

const remote = process.argv[2]
const prefix = '/vue-liquid-glass/'
const server = remote ? undefined : await startPreview(prefix)
const base = new URL(remote || 'http://127.0.0.1:' + server.address().port + prefix)
if (!base.pathname.endsWith('/')) base.pathname += '/'
const url = path => new URL(path, base).href
const scoped = href => {
  const parsed = new URL(href)
  return parsed.origin !== base.origin || parsed.pathname.startsWith(base.pathname)
}
let browser
try {
  expect(base.pathname, 'Pass the project URL, including its subpath').not.toBe('/')
  browser = await chromium.launch({ args: ['--enable-unsafe-swiftshader'] })
  const errors = new Set()
  const assets = new Set()
  const missing = new Map([
    [url('docs/pages-smoke-missing/'), 'Page not found'],
    [url('tr/docs/pages-smoke-missing/'), 'Sayfa bulunamadı'],
  ])
  async function openPage(options) {
    const page = await browser.newPage({ reducedMotion: 'reduce', ...options })
    page.setDefaultTimeout(20000)
    // Keep copied Markdown in this tab and avoid touching the user's system clipboard.
    await page.addInitScript(() => {
      Object.defineProperty(navigator, 'clipboard', {
        value: { async writeText(text) { window.copiedMarkdown = text } },
      })
    })
    page.on('pageerror', error => errors.add(error.message))
    page.on('console', event => {
      if (missing.has(event.location().url) && /Failed to load resource.*404/.test(event.text())) return
      if (event.type() === 'error' || /hydration.*mismatch|\[Vue warn\]/i.test(event.text())) errors.add(event.text().slice(0, 260))
    })
    page.on('request', request => {
      if (!scoped(request.url())) errors.add('Request outside project: ' + request.url())
    })
    page.on('requestfailed', request => {
      const reason = request.failure()?.errorText
      // A navigation can cancel old prefetches, and Chromium reports a download as an aborted navigation.
      if (reason !== 'net::ERR_ABORTED') errors.add(reason + ' ' + request.url())
    })
    page.on('response', response => {
      if (response.status() === 404 && missing.has(response.url())) return
      if (response.status() >= 400) errors.add(response.status() + ' ' + response.url())
      if (response.ok() && response.url().startsWith(url('_nuxt/'))) assets.add(response.request().resourceType())
    })
    return page
  }
  const page = await openPage({ locale: 'en-US', viewport: { width: 1280, height: 880 } })

  async function documentReady(path, lang = 'en') {
    await expect(page).toHaveURL(current => current.href === url(path) || current.href === url(path + '/'), { timeout: 20000 })
    await expect(page.locator('html')).toHaveAttribute('lang', lang)
    await expect(page.locator('#glass-critical')).toHaveCount(0)
    const links = await page.locator('link[href], a[href], script[src], img[src]').evaluateAll(nodes =>
      nodes.map(node => node.href || node.src).filter(Boolean))
    expect(links.filter(link => !scoped(link)), page.url() + ' leaked links').toEqual([])
    expect([...errors]).toEqual([])
  }

  async function copyPage(label, markdown) {
    const response = page.waitForResponse(r => new URL(r.url()).pathname.endsWith('/select.md'))
    await page.getByRole('button', { name: label, exact: true }).click()
    const copied = await response
    expect(copied.status()).toBe(200)
    expect(copied.url()).toBe(url(markdown))
    const body = (await (await resource(markdown)).body()).toString('utf8')
    expect(body).toContain('[JSON](' + base.pathname + 'r/select.json)')
    await expect.poll(() => page.evaluate(() => window.copiedMarkdown)).toBe(body)
  }

  async function checkBrand(home) {
    for (const region of ['banner', 'contentinfo']) {
      const brand = page.getByRole(region).getByRole('link', { name: 'Liquid Glass', exact: true })
      await expect(brand).toHaveAttribute('href', base.pathname + home)
      const icon = brand.locator('img')
      await expect(icon).toBeVisible()
      await expect.poll(() => icon.evaluate(img => img.complete && img.naturalWidth > 0)).toBe(true)
    }
    await expect(page.getByRole('contentinfo').getByRole('link', { name: 'Onur Gültekin', exact: true }))
      .toHaveAttribute('href', 'https://github.com/onurgultekin')
  }

  async function resource(path) {
    const response = await page.request.get(url(path))
    expect(response.status(), path).toBe(200)
    expect(response.url()).toBe(url(path))
    return response
  }

  const landing = await page.goto(base.href)
  expect(landing.status()).toBe(200)
  await documentReady('')
  await expect(page.locator('style[data-glass-style="liquid-glass"]')).toHaveCount(1)
  expect(assets.has('stylesheet') && assets.has('script'), 'Missing Nuxt CSS or JS').toBe(true)
  await page.getByRole('slider').press('End')
  await documentReady('docs')
  await page.locator('#components').getByRole('link', { name: 'Select', exact: true }).click()
  await documentReady('docs/select')
  await checkBrand('')
  const preview = page.locator('#preview')
  await preview.getByRole('tab', { name: 'Code', exact: true }).click()
  await expect(preview.locator('pre')).toContainText('<script setup lang="ts">')
  await expect(preview.locator('pre')).toContainText('<GlassSelect v-model=')

  // A deep link without a trailing slash must reach the prerendered directory index.
  const detail = await page.goto(url('docs/select'))
  expect(detail.status()).toBe(200)
  expect(detail.url()).toBe(url('docs/select/'))
  expect(await detail.text()).toContain('data-demo="glass-select-basic"')
  await documentReady('docs/select')
  const trigger = preview.locator('button[aria-expanded]')
  await trigger.click()
  await page.getByRole('option', { name: 'Express' }).click()
  await expect(trigger).toContainText('Express')
  await expect(page.locator('article a[href$="select.md"]')).toHaveAttribute('href', base.pathname + 'docs/select.md')
  await expect(page.locator('article a[href$="select.json"]')).toHaveAttribute('href', base.pathname + 'r/select.json')

  await copyPage('Copy page', 'docs/select.md')
  await page.locator('footer a[hreflang="tr"]').click()
  await documentReady('tr/docs/select', 'tr')
  await expect(preview.getByRole('tab', { name: 'Kod', exact: true })).toBeVisible()
  await expect(page.locator('article a[href$="select.md"]')).toHaveAttribute('href', base.pathname + 'tr/docs/select.md')
  await copyPage('Sayfayı kopyala', 'tr/docs/select.md')
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto(url('tr/docs/select/'))
  await documentReady('tr/docs/select', 'tr')
  await checkBrand('tr')
  await page.getByRole('button', { name: 'Menü', exact: true }).click()
  await page.getByRole('dialog').getByRole('link', { name: 'Kurulum' }).click()
  await documentReady('tr/docs/installation', 'tr')
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Kurulum')
  await expect(page.locator('main')).toContainText(pkg.name + '/style.css')
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390)
  const download = page.locator('main a[download]')
  await expect(download).toHaveAttribute('href', base.pathname + archive)
  const pending = page.waitForEvent('download')
  await download.click()
  const file = await pending
  expect(file.suggestedFilename()).toBe(archive)
  const bytes = await readFile(await file.path())
  expect(gunzipSync(bytes).includes('package/lib/index.js')).toBe(true)
  const sha256 = createHash('sha256').update(bytes).digest('hex')
  console.log(archive, 'SHA-256', sha256)
  if (process.env.RELEASE_SHA256) expect(sha256).toBe(process.env.RELEASE_SHA256)
  if (server) expect(bytes.equals(await readFile(resolve(root, archive)))).toBe(true)
  await page.locator('footer a[hreflang="en"]').click()
  await documentReady('docs/installation')
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Installation')
  await page.reload()
  await documentReady('docs/installation')

  // A Turkish browser opens English URLs in English until the visitor chooses Turkish.
  const phone = await openPage({ locale: 'tr-TR', isMobile: true, hasTouch: true, viewport: { width: 390, height: 844 } })
  const deep = 'docs/select/?langtest=1#preview'
  await phone.goto(url(deep))
  await expect(phone).toHaveURL(url(deep))
  await expect(phone.locator('html')).toHaveAttribute('lang', 'en')
  await expect(phone.locator('style[data-glass-style="liquid-glass"]')).toHaveCount(1)
  await phone.locator('footer a[hreflang="tr"]').tap()
  await expect(phone).toHaveURL(url('tr/' + deep.replace('/?', '?')))
  await expect(phone.locator('html')).toHaveAttribute('lang', 'tr')
  await expect(phone.locator('style[data-glass-style="liquid-glass"]')).toHaveCount(1)
  await phone.locator('#preview').getByRole('tab', { name: 'Kod', exact: true }).tap()
  await expect(phone.locator('#preview pre')).toContainText('GlassSelect')

  for (const lang of ['', 'tr/']) {
    const markdown = lang + 'docs/select.md'
    expect(await (await resource(markdown)).text()).toContain('## GlassSelect')
    const index = await (await resource(lang + 'llms.txt')).text()
    expect(index).toContain('(' + base.pathname + markdown + ')')
    expect(index).not.toMatch(/\]\(\/(?:tr\/)?docs\//)
    expect(await (await resource(lang + 'llms-full.txt')).text()).toContain('## GlassSelect')
  }
  const catalog = await (await resource('r/index.json')).json()
  expect(catalog.name).toBe(pkg.name)
  expect(catalog.version).toBe(pkg.version)
  for (const item of catalog.items) expect(item.href).toBe(base.pathname + 'r/' + item.name + '.json')
  const select = await (await resource('r/select.json')).json()
  expect(select.files.find(file => file.path.endsWith('/glass-select.ts')).content).toContain('export const GlassSelect')
  for (const [href, heading] of missing) {
    const response = await page.goto(href)
    expect(response.status()).toBe(404)
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(heading)
  }
  expect([...errors]).toEqual([])
  console.log('Pages smoke passed at ' + base.href + ' (SSR, hydration, English/Turkish, mobile, Vue source, select, package and static resources).')
} finally {
  await browser?.close()
  server?.close()
}
