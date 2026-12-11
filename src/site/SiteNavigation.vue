<script setup lang="ts">
import { ChevronDown } from '@lucide/vue'
import { catalog, guides } from '../docs/content'
import { useSite } from './useSite'

const { ui, locale, path, doc, link, resource } = useSite()
const section = computed(() => {
  if (path.value === '/docs/ai') return 'ai'
  if (catalog.some(c => path.value === '/docs/' + c.slug)) return 'components'
  if (path.value.startsWith('/docs')) return 'docs'
  return ''
})
const nav = ref<HTMLElement>()
const trigger = ref<HTMLButtonElement>()
const list = ref<HTMLElement>()
const panel = ref<HTMLElement>()
const open = ref(false)
const hover = ref(false)
const focus = ref(false)
const highlight = ref({ x: 0, width: 0, instant: true })
const shown = computed(() => hover.value || focus.value || open.value)
let timer: ReturnType<typeof setTimeout>
const stayOpen = () => clearTimeout(timer)

function move(item: HTMLElement) {
  highlight.value = { x: item.offsetLeft, width: item.offsetWidth, instant: !shown.value }
}
function enter(event: PointerEvent) {
  if (event.pointerType !== 'mouse') return
  const item = event.currentTarget as HTMLElement
  move(item)
  hover.value = true
  clearTimeout(timer)
  if (item === trigger.value) timer = setTimeout(() => { open.value = true }, 80)
  else open.value = false
}
function leave() {
  hover.value = false
  clearTimeout(timer)
  if (!panel.value?.contains(document.activeElement)) timer = setTimeout(close, 150)
}
function close() {
  clearTimeout(timer)
  open.value = false
}
function toggle() {
  clearTimeout(timer)
  move(trigger.value!)
  open.value = !open.value
}
function onFocus(event: FocusEvent) {
  const target = event.target as HTMLElement
  if (target.parentElement === list.value) {
    if (target !== trigger.value) close()
    move(target)
  }
  focus.value = true
}
function onBlur(event: FocusEvent) {
  if (!nav.value?.contains(event.relatedTarget as Node)) {
    focus.value = false
    close()
  }
}
function outside(event: Event) {
  if (!nav.value?.contains(event.target as Node)) close()
}
async function keys(event: KeyboardEvent) {
  const target = event.target as HTMLElement
  const inPanel = panel.value?.contains(target)
  const key = event.key
  if (key === 'Escape' && open.value) {
    event.preventDefault()
    close()
    trigger.value?.focus()
    return
  }
  if (target === trigger.value && (['ArrowDown', 'ArrowUp'].includes(key) || (key === 'Tab' && open.value && !event.shiftKey))) {
    event.preventDefault()
    if (!open.value) toggle()
    await nextTick()
    const links = panel.value?.querySelectorAll('a')
    if (links) links[key === 'ArrowUp' ? links.length - 1 : 0]?.focus()
    return
  }
  const previous = inPanel ? 'ArrowUp' : 'ArrowLeft'
  const next = inPanel ? 'ArrowDown' : 'ArrowRight'
  if (![previous, next, 'Home', 'End'].includes(key)) return
  event.preventDefault()
  const items = Array.from((inPanel ? panel : list).value!.querySelectorAll<HTMLElement>('button, a'))
  const index = items.indexOf(target)
  const to = key === 'Home' ? 0 : key === 'End' ? items.length - 1 : index + (key === next ? 1 : -1)
  items[(to + items.length) % items.length]?.focus()
}
watch(path, close)
onMounted(() => document.addEventListener('pointerdown', outside))
onBeforeUnmount(() => {
  close()
  document.removeEventListener('pointerdown', outside)
})
</script>

<template>
  <nav ref="nav" :aria-label="ui.nav.primary" class="absolute left-1/2 hidden w-max -translate-x-1/2 md:block"
    @pointerleave="leave" @focusin="onFocus" @focusout="onBlur" @keydown="keys">
    <div ref="list" class="relative flex items-center rounded-full border border-border bg-surface/70 p-1 shadow-[0_1px_2px_rgba(0,0,0,0.04)]">
      <span aria-hidden="true" class="dock-highlight pointer-events-none absolute inset-y-1 left-0 rounded-full bg-muted shadow-[inset_0_0_0_1px_var(--border)]"
        :class="{ instant: highlight.instant }"
        :style="{ translate: highlight.x + 'px 0', width: highlight.width + 'px', opacity: shown ? 1 : 0 }" />
      <button ref="trigger" class="dock-item" :class="{ active: section === 'docs' }" :aria-expanded="open" aria-controls="docs-panel"
        @pointerenter="enter" @click="toggle">
        {{ ui.nav.docs }} <ChevronDown :size="12" class="opacity-60 motion-safe:transition-transform motion-safe:duration-200" :class="{ 'rotate-180': open }" />
      </button>
      <NuxtLink :to="link('/docs')" class="dock-item" :class="{ active: section === 'components' }" @pointerenter="enter">{{ ui.nav.components }}</NuxtLink>
      <NuxtLink :to="link('/docs/ai')" class="dock-item" :class="{ active: section === 'ai' }" @pointerenter="enter">{{ ui.nav.ai }}</NuxtLink>
    </div>
    <Transition name="docs-panel">
      <div v-if="open" id="docs-panel" ref="panel" class="absolute top-full left-1/2 z-50 w-[min(520px,calc(100vw-2rem))] origin-top -translate-x-1/2 pt-2.5"
        @pointerenter="stayOpen" @click="close">
        <div class="flex max-h-[calc(100dvh-5rem)] flex-col gap-0.5 overflow-y-auto rounded-[18px] border border-border bg-popover p-2 text-ui shadow-[0_16px_48px_-12px_rgba(0,0,0,0.25),0_2px_6px_rgba(0,0,0,0.05)]">
          <NuxtLink v-for="g in guides" :key="g.slug" :to="doc(g.slug)" class="dock-link">
            <span class="leading-none font-medium">{{ g.title[locale] }}</span>
            <span class="leading-snug text-muted-foreground">{{ g.description[locale] }}</span>
          </NuxtLink>
          <NuxtLink :to="link('/changelog')" class="dock-link">
            <span class="leading-none font-medium">{{ ui.changelog.title }}</span>
            <span class="leading-snug text-muted-foreground">{{ ui.changelog.description }}</span>
          </NuxtLink>
          <div class="mt-0.5 border-t border-border pt-1">
            <a :href="resource('/llms.txt')" class="flex items-center justify-between rounded-lg px-3 py-2.5 hover:bg-muted">
              <span class="font-mono text-caption">llms.txt</span>
              <span class="text-muted-foreground">{{ ui.nav.llms }}</span>
            </a>
          </div>
        </div>
      </div>
    </Transition>
  </nav>
</template>
