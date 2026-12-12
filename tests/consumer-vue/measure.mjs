// Copied into the installed consumer by verify.mjs. Use its own Vite and dependencies.
import { strict as assert } from 'node:assert'
import { gzipSync } from 'node:zlib'
import { build } from 'vite'

const result = await build({
  configFile: false,
  logLevel: 'warn',
  build: { write: false, rollupOptions: { input: 'button.js' } },
})
const chunks = result.output.filter(file => file.type === 'chunk')
const entry = chunks.find(chunk => chunk.isEntry)
assert(entry, 'Expected a button-only entry point')
const modules = chunks.flatMap(chunk => Object.keys(chunk.modules).map(path => path.replaceAll('\\', '/')))
const unexpected = modules.filter(path =>
  /\/@ui-sdk\/vue\/dist\/(?:carousel|date-input|accordion|switch|dialog|segmented-control|drawer|tooltip)\.js$/.test(path) ||
  /\/nuxt-vue-liquid-glass\/lib\/glass-(?:sweep|wave-renderer|accordion|tabs|carousel|date-reel|dock|fab|bottom-sheet|navbar|progress|tooltip|dynamic-island|floating-toolbar|magnifier|media-player|number-pad|pull-to-refresh)(?:-[\w-]+)?\.js$/.test(path))
assert.deepEqual(unexpected, [], 'A single GlassButton import pulled in unrelated controls')
console.log('GlassButton entry including Vue:', Buffer.byteLength(entry.code), 'bytes,', gzipSync(entry.code).length, 'gzip')
