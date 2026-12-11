# Liquid Glass UI for Vue and Nuxt

[Live demos](https://onurgultekin.github.io/vue-liquid-glass/) · [Documentation](https://onurgultekin.github.io/vue-liquid-glass/docs/) · [Türkçe dokümantasyon](https://onurgultekin.github.io/vue-liquid-glass/tr/docs/) · [Repository](https://github.com/onurgultekin/vue-liquid-glass) · [Report an issue](https://github.com/onurgultekin/vue-liquid-glass/issues)

A Vue 3 port of [Bilal Abdullah Gürşen’s original React project, Liquid Glass UI](https://github.com/bilalgursen/liquid-glass). The library ships ES modules, TypeScript declarations and a stylesheet. Its interactive components use Vue slots, events and `v-model`. The documentation runs on Nuxt 4 with SSR and static generation.

[English](#quick-start) · [Türkçe](#hızlı-başlangıç) · [Development](#development) · [License](LICENSE) · [Third-party notices](THIRD_PARTY_NOTICES.md)

**[0.1.1 release notes](https://onurgultekin.github.io/vue-liquid-glass/changelog/)** · Glass canvases keep their dimensions through Vue updates. Popovers and dropdown menus stay on screen when they change sides. The refreshed demos include the Card backdrop and Slide to Confirm alarm. Opening the code tab preserves your selections.

## Quick start

Nuxt is optional. Run this command in a Vue 3.5+ or Nuxt project.

```sh
npm install nuxt-vue-liquid-glass@0.1.1
```

**Vue** — import the stylesheet once, for example in `src/main.ts`.

```ts
import 'nuxt-vue-liquid-glass/style.css'
```

**Nuxt** — register that same stylesheet in `nuxt.config.ts`. The components handle client-side rendering effects after mount. No plugin or `ClientOnly` wrapper is required.

```ts
export default defineNuxtConfig({
  css: ['nuxt-vue-liquid-glass/style.css'],
})
```

**Use the same component in either framework.** Put this in a Vue single-file component.

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { GlassButton, GlassTabs, Switch } from 'nuxt-vue-liquid-glass'

const view = ref('week')
const alerts = ref(true)
const saved = ref(false)
const options = [
  { value: 'week', label: 'Week' },
  { value: 'month', label: 'Month' },
]
</script>

<template>
  <GlassTabs v-model="view" aria-label="View" :options="options" />
  <Switch v-model="alerts" label="Notifications" />
  <GlassButton @click="saved = true">{{ saved ? 'Saved' : 'Save' }}</GlassButton>
</template>
```

Vue 3.5+ is the peer dependency. The package installs `@ui-sdk/core` and `@ui-sdk/vue` together at `0.1.0-beta.13`. The compiled stylesheet contains the utilities used by the components. The live examples also use Tailwind CSS 4 for their own layout and `@lucide/vue` for icons. Those are optional when using the prebuilt kit. If an example imports a UI SDK primitive directly, include the pinned packages in your own dependencies.

For manual dark mode set `data-theme="dark"` or `class="dark"` on an ancestor. Provide a visible backdrop, such as lines, text or opaque shapes, to reveal refraction. SSR renders the controls with CSS before the WebGL2 layer mounts. Browsers without WebGL2 retain the CSS fallback. Some effects, like a full-page sweep, also depend on browser support for view transitions.

**Local archive option.** Download the published `.tgz` from [Installation](https://onurgultekin.github.io/vue-liquid-glass/docs/installation/). To build from source, run `npm ci`, `npm run typecheck` and `npm run archive` at the root of the checkout using a supported Node.js version listed under [Development](#development). The local build writes the archive to `public/`. Copy the archive into your application and run `npm install ./nuxt-vue-liquid-glass-0.1.1.tgz` there.

## Hızlı başlangıç

Vue 3.5+ ile paketi kullanmak için Nuxt gerekmez. Aşağıdaki komutu Vue veya Nuxt projenin kökünde çalıştır.

```sh
npm install nuxt-vue-liquid-glass@0.1.1
```

**Vue** — `src/main.ts` içinde `import 'nuxt-vue-liquid-glass/style.css'` satırını bir kez ekle.

**Nuxt** — `nuxt.config.ts` içinde `css: ['nuxt-vue-liquid-glass/style.css']` kullan. Bileşenler SSR ile çalışır. Ek bir Nuxt modülü veya `ClientOnly` gerekmez.

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { GlassButton, Switch } from 'nuxt-vue-liquid-glass'

const bildirimler = ref(true)
const kaydedildi = ref(false)
</script>

<template>
  <Switch v-model="bildirimler" label="Bildirimler" />
  <GlassButton @click="kaydedildi = true">
    {{ kaydedildi ? 'Kaydedildi' : 'Kaydet' }}
  </GlassButton>
</template>
```

Paket gerekli UI SDK bağımlılıklarını kurar ve derlenmiş stilleri içerir. Örneklerdeki ek yerleşim sınıfları için Tailwind CSS 4, simgeler için `@lucide/vue` kullanılır. Bu iki bağımlılık hazır paketi kullanırken isteğe bağlıdır. Koyu tema için bir üst öğeye `data-theme="dark"` veya `class="dark"` ekle. WebGL2 desteklenmediğinde bileşenlerin CSS görünümü korunur.

**Yerel arşiv seçeneği.** [Kurulum](https://onurgultekin.github.io/vue-liquid-glass/tr/docs/installation/) sayfasından yayımlanan `.tgz` dosyasını indir. Kaynaktan derlemek için Node.js 24 serisinde 24.15.0 veya üzerini ya da Node.js 26 kullanarak bu deponun kökünde sırasıyla `npm ci`, `npm run typecheck` ve `npm run archive` çalıştır. Derleme, arşivi `public/` klasörüne yazar. Arşivi uygulamana kopyala ve uygulama klasöründe `npm install ./nuxt-vue-liquid-glass-0.1.1.tgz` çalıştır.

## Development

For a source checkout, use a Node.js version supported by the locked Nuxt 4.7.1 development dependency (`^22.22.3 || ^24.15.0 || >=26.0.0`). We tested with Node.js 26.5.0. These versions apply to building this repository. A Vue application using the prebuilt package does not need Nuxt.

```sh
npm ci
npm run dev
```

Open `/docs` or `/tr/docs` on the local server. A clean development checkout links to the build instructions. Run `npm run archive` and restart the development server to enable direct downloads.

When building directly from a fresh checkout, run `npm run typecheck` after `npm ci` and before any build, archive or generation command. This prepares the Nuxt TypeScript configuration that Vite reads during the library build.

| Command | Result |
| --- | --- |
| `npm run build:lib` | Tree-shakable ES modules, declarations and CSS in `lib/` |
| `npm run archive` | Local npm tarball in `public/` |
| `npm run docs` | Localized `llms.txt`, `llms-full.txt`, Markdown and source registry |
| `npm run typecheck` | Type-check the Nuxt site, components and live Vue files |
| `npm run generate` | Create and verify the static site at `.output/public` |
| `npm run build` | Production Nuxt server with prerendered public routes |
| `npm run preview` | Serve the latest Nuxt build |

### GitHub Pages

The [Pages workflow](.github/workflows/pages.yml) publishes the English and Turkish documentation on pushes to `main` and manual runs from `main`. To build locally with the same project path, run these commands from the repository root.

```sh
npm ci
npm run typecheck
NUXT_APP_BASE_URL=/vue-liquid-glass/ npm run generate
```

Serve `.output/public` at `/vue-liquid-glass/`. The local site includes an archive built from the checkout. Before deployment, the workflow replaces it with the npm release matching `package.json` and verifies its SHA-256. For each new release, update `RELEASE_SHA256` in the workflow to match the published tarball. The deployment stops if the version is unavailable or its checksum differs.

### Source and verification

**Source distribution.** Copy [the component folder](src/components/liquid-glass) and preserve its relative paths, [MIT license](LICENSE) and [third-party notices](THIRD_PARTY_NOTICES.md). Install `@ui-sdk/core@0.1.0-beta.13` and `@ui-sdk/vue@0.1.0-beta.13`, configure Tailwind CSS 4 to scan the copied folder and import from the copied index. The generated `/r/index.json` links to source bundles per component, including the files they import. For guidance see [the local skill](skills/liquid-glass/SKILL.md).

**Verification.** The consumer tests install the local archive in temporary projects with their own dependencies. Run them after building the archive. Browser tests need Playwright browsers.

```sh
npx playwright install chromium webkit
npm run archive
npm run test:consumer:vue
npm run test:consumer:nuxt
npm run test:e2e
```

To check a production build, run `npm run build` followed by `NITRO_HOST=127.0.0.1 NITRO_PORT=3434 node .output/server/index.mjs`. In another terminal run the commands below. WebKit runs a mobile viewport smoke test, which does not cover physical iPhone hardware.

```sh
PLAYWRIGHT_BASE_URL=http://127.0.0.1:3434 npm run test:e2e
PLAYWRIGHT_BASE_URL=http://127.0.0.1:3434 npm run test:webkit
```
