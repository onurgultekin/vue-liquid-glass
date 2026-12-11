import assert from 'node:assert/strict'
import { existsSync, readFileSync, statSync } from 'node:fs'
import { catalog, pages } from '../src/docs/content.ts'
import { releases } from '../src/docs/changelog.ts'
import { docsPath, iconURL, LOCALES, localizedPath, siteBase } from '../src/site/i18n.ts'

const root = '.output/public'
const base = siteBase(process.env.NUXT_APP_BASE_URL)
const href = path => base + path.slice(1)
const read = path => readFileSync(root + path, 'utf8')
const checked = new Set()
function verifyLink(url, source) {
  const path = url.split(/[?#]/)[0]
  if (checked.has(path)) return
  assert.ok(path.startsWith(base), source + ' links outside ' + base + ' to ' + url)
  const target = root + '/' + path.slice(base.length)
  assert.ok(existsSync(target), source + ' links to missing ' + url)
  if (statSync(target).isDirectory()) assert.ok(existsSync(target + '/index.html'), url)
  checked.add(path)
}
function verifyHTML(file) {
  const html = read(file)
  assert.doesNotMatch(html, /href="[^"]*(?:\/sponsors|ihh\.org\.tr)|Save Children|navigator\.languages/, file)
  for (const [, url] of html.matchAll(/\b(?:href|src)="(\/[^"]*)"/g)) verifyLink(url, file)
  for (const icon of ['/favicon.svg', '/favicon.ico', '/apple-touch-icon.png']) {
    assert.ok(html.includes('href="' + iconURL(base, icon) + '"'), file + ' missing ' + icon)
  }
  return html
}
// Only the static build emits a client fallback for unknown routes.
if (existsSync(root + '/200.html')) {
  verifyHTML('/200.html')
  verifyHTML('/404.html')
}
const { name, version } = JSON.parse(readFileSync('package.json', 'utf8'))
const archive = '/' + name + '-' + version + '.tgz'
assert.ok(statSync(root + archive).size > 1024, archive)
for (const l of LOCALES) {
  const path = url => localizedPath(url, l)
  assert.ok(!existsSync(root + path('/sponsors/index.html')), 'Unexpected sponsor page')
  const llms = read(path('/llms.txt'))
  const full = read(path('/llms-full.txt'))
  const history = read(path('/changelog.md'))
  const changes = read(path('/changelog/index.html'))
  for (const release of releases) {
    for (const change of release.changes) assert.ok(history.includes(change[l]) && changes.includes(change[l]), release.version)
  }
  const prose = full.replace(/^```[^]*?^```$/gm, '')
  for (const [, url] of prose.matchAll(/(?:\]\(|^)(\/(?!\/)[^\s)]+)/gm)) verifyLink(url, path('/llms-full.txt'))
  for (const p of pages) {
    const url = path(docsPath(p.slug))
    const html = verifyHTML(url + '/index.html')
    assert.ok(html.includes('lang="' + l + '"'), url)
    assert.ok(html.includes(p.title[l]), url)
    for (const lang of LOCALES) {
      const alt = href(localizedPath(docsPath(p.slug), lang))
      assert.ok(html.includes('hreflang="' + lang + '" href="' + alt + '"'), url)
    }
    const md = path('/docs/' + p.slug + '.md')
    assert.ok(llms.includes('](' + href(md) + ')') && full.includes(read(md).trimEnd()), md)
    assert.ok(html.includes('href="' + href(md) + '"'), md)
    if (p.hero) assert.ok(html.includes('data-demo="' + p.hero + '"'), url)
    if (p.slug === 'installation') assert.ok(html.includes('href="' + href(archive) + '"'), url)
  }
  for (const slug of ['/', '/changelog']) {
    assert.ok(verifyHTML(path(slug).replace(/\/$/, '') + '/index.html').includes('<h1'), slug)
  }
}
const registry = JSON.parse(read('/r/index.json'))
for (const slug of ['liquid-glass', ...catalog.map(p => p.slug)]) {
  assert.equal(registry.items.find(i => i.name === slug)?.href, href('/r/' + slug + '.json'))
  const item = JSON.parse(read('/r/' + slug + '.json'))
  assert.ok(item.files.length > 0)
  for (const file of item.files) assert.equal(file.content, readFileSync('src/' + file.path, 'utf8'), file.path)
}
console.log('Verified localized HTML, Markdown, live demos, registry, package archive and ' + checked.size + ' local URLs under ' + base)
