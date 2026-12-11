<script setup lang="ts">
import SiteHeader from './site/SiteHeader.vue'
import SiteFooter from './site/SiteFooter.vue'
import { useSite } from './site/useSite'
import { localizedPath, LOCALES, siteURL } from './site/i18n'
import { GLASS_CSS } from './components/liquid-glass/glass-layer'

const { locale, path, ui } = useSite()
const { baseURL } = useRuntimeConfig().app
const routeKey = (route: { path: string }) => route.path
// Component mounts hand over to the kit's single, reference-counted client sheet.
onMounted(() => document.getElementById('glass-critical')?.remove())
useHead(() => ({
  htmlAttrs: { lang: locale.value },
  titleTemplate: '%s · Liquid Glass UI',
  link: LOCALES.map(l => ({ rel: 'alternate', hreflang: l, href: siteURL(baseURL, localizedPath(path.value, l)) })),
  style: [
    { key: 'layer-order', tagPriority: 'critical', innerHTML: '@layer theme, base, components, utilities;' },
    ...(import.meta.server ? [{ id: 'glass-critical', innerHTML: GLASS_CSS }] : []),
  ],
}))
</script>

<template>
  <a href="#main" class="sr-only z-50 bg-background focus:not-sr-only focus:fixed focus:p-4">{{ ui.nav.skip }}</a>
  <SiteHeader />
  <NuxtPage :page-key="routeKey" />
  <SiteFooter />
</template>
