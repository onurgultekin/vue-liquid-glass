<script setup lang="ts">
import Download from './Download.vue'
import { ArrowRight } from '@lucide/vue'
import { GlassSlideToConfirm } from '../components/liquid-glass/glass-slide-to-confirm'
import { SWEEP, pullPage, sweepFrom, sweepPage } from '../components/liquid-glass/glass-sweep'
import { catalog } from '../docs/content'
import { usage, install, isPreview, previewInstall } from '../docs/guides'
import CodeBlock from './CodeBlock.vue'
import { LANDING_TURN } from './landing-turn'
import { ENTERED_KEY } from './i18n'
import { useSite } from './useSite'

const { ui, locale, doc, link } = useSite()
const slide = ref<HTMLElement>()
const router = useRouter()
const slider = () => slide.value?.querySelector('[role=slider]')
let stop: (() => void) | undefined
let timer: number
onMounted(() => {
  const pill = slider()
  if (pill) stop = pullPage(pill, LANDING_TURN.from)
  timer = window.setTimeout(() => {
    document.documentElement.dataset.entered = ''
    try { sessionStorage.setItem(ENTERED_KEY, '1') } catch {}
  }, 2800)
})
onBeforeUnmount(() => { stop?.(); clearTimeout(timer) })
async function openDocs() {
  const target = link('/docs')
  const loaded = preloadRouteComponents(target).catch(() => {})
  const change = async () => {
    await router.push(target)
    await nextTick()
  }
  const pill = slider()
  if (pill) {
    const work = Promise.all([loaded, new Promise<void>(resolve => window.setTimeout(resolve, SWEEP.gather))])
    if (sweepPage({ ...sweepFrom(pill, LANDING_TURN.from), ...LANDING_TURN, under: null, work, change })) return work
  }
  await loaded
  window.setTimeout(change, 520)
}
</script>

<template>
  <main id="main" class="-mt-16">
    <section class="relative overflow-hidden">
      <div class="frame flex min-h-[max(560px,100svh)] bg-background flex-col items-center justify-center px-4 pt-28 pb-20 text-center sm:px-5 sm:pt-32 sm:pb-24">
        <h1 class="font-display text-[46px] leading-none tracking-[-0.015em] text-balance sm:text-[clamp(46px,7.2vw,104px)] sm:whitespace-nowrap">
          <span class="enter -m-6 block p-6 [--d:0.4s]">{{ ui.hero.title }}</span>
        </h1>
        <p class="enter mt-6 max-w-[40ch] text-lead leading-relaxed text-balance text-muted-foreground [--d:0.6s] [--rise:12px] sm:text-[19px]">{{ ui.hero.subtitle }}</p>
        <div ref="slide" class="enter mt-12 flex w-full justify-center [--d:0.75s] [--rise:12px]">
          <div data-sweep-keep class="-mx-20 -mt-12 -mb-28 box-content w-full max-w-sm rounded-[80px] px-20 pt-12 pb-28">
            <GlassSlideToConfirm size="xl" :fill="false" :pending-label="ui.hero.opening" :success-label="ui.hero.opening" :on-confirm="openDocs">{{ ui.hero.slide }}</GlassSlideToConfirm>
          </div>
        </div>
      </div>
    </section>
    <section class="border-t border-rail">
      <div class="frame divided px-6 pt-24 pb-32 sm:pt-28 md:pb-40">
        <p class="mx-auto max-w-[30ch] text-center font-display text-[26px] leading-[1.18] tracking-[-0.01em] text-balance sm:text-[36px]">
          {{ ui.set.title }} <span class="text-muted-foreground">{{ ui.set.description }}</span>
        </p>
        <nav class="mx-auto mt-10 flex max-w-[52rem] flex-wrap justify-center gap-x-5 gap-y-2 text-body">
          <NuxtLink v-for="item in catalog" :key="item.slug" :to="doc(item.slug)" class="link">{{ item.title[locale] }}</NuxtLink>
          <NuxtLink :to="link('/docs')" class="inline-flex items-center gap-1">{{ ui.nav.allComponents }} <ArrowRight :size="16" /></NuxtLink>
        </nav>
      </div>
    </section>
    <section class="border-t border-rail">
      <div class="frame divided px-6 py-28 text-center sm:px-10 md:py-40">
        <h2 class="page-title mx-auto max-w-[20ch]">{{ ui.facts.title }}</h2>
        <div class="mt-16 grid gap-14 md:mt-24 md:grid-cols-3 md:gap-8">
          <div v-for="fact in ui.facts.items" :key="fact.fig">
            <p class="font-mono text-caption text-muted-foreground">{{ fact.fig }}</p>
            <p class="mt-6 text-[64px] leading-none font-semibold tracking-[-0.05em] sm:text-[80px]">{{ fact.stat }}</p>
            <p class="mt-4 text-lead font-medium">{{ fact.title }}</p>
            <p class="mx-auto mt-3 max-w-[32ch] text-body text-pretty text-muted-foreground">{{ fact.body }}</p>
          </div>
        </div>
      </div>
    </section>
    <section id="start" class="border-t border-rail">
      <div class="frame divided p-3">
        <div class="rounded-[28px] bg-linear-to-b from-background to-muted px-5 pt-24 pb-16 md:px-12">
          <h2 class="page-title text-center">{{ ui.install.title }}</h2>
          <p class="mx-auto mt-4 max-w-[46ch] text-center text-lead text-pretty text-muted-foreground">{{ isPreview ? previewInstall[locale] : ui.install.description }}</p>
          <div class="mx-auto mt-14 grid max-w-[1040px] gap-5 md:grid-cols-[5fr_6fr] md:items-start">
            <div class="min-w-0">
              <CodeBlock :code="install" title="Terminal" />
              <div class="mt-4"><Download /></div>
              <p class="mt-4 text-body-sm text-muted-foreground">{{ ui.install.ai }} <NuxtLink :to="doc('ai')" class="text-foreground underline">{{ ui.install.aiLink }}</NuxtLink></p>
            </div>
            <CodeBlock :code="usage" title="Toolbar.vue" />
          </div>
        </div>
      </div>
    </section>
  </main>
</template>
