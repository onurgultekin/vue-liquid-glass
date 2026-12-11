<script setup lang="ts">
import { ArrowUp } from '@lucide/vue'
import { useSite } from './useSite'

const props = defineProps<{ items: [string, string][] }>()
const { ui } = useSite()
const list = ref<HTMLElement>()
const active = ref(props.items[0]?.[0])
const marker = ref<{ translate: string; height: string }>()
let frame = 0
let size: ResizeObserver
let sections: HTMLElement[] = []

function update() {
  frame = 0
  if (!list.value?.offsetWidth || !sections.length) return
  // Pick the last section to pass the reading line, including tall interactive examples.
  const readingLine = Math.max(88, innerHeight * 0.4)
  const current = sections.findLast(section => section.getBoundingClientRect().top <= readingLine) ?? sections[0]
  active.value = current.id
  const element = list.value.querySelector<HTMLElement>('[data-toc="' + current.id + '"]')
  if (element) marker.value = { translate: '0 ' + element.offsetTop + 'px', height: element.offsetHeight + 'px' }
}
function schedule() {
  if (!frame) frame = requestAnimationFrame(update)
}
onMounted(() => {
  sections = props.items.map(([id]) => document.getElementById(id)).filter((el): el is HTMLElement => !!el)
  size = new ResizeObserver(schedule)
  for (const section of sections) size.observe(section)
  if (list.value) size.observe(list.value)
  window.addEventListener('scroll', schedule, { passive: true })
  window.addEventListener('resize', schedule)
  update()
})
onBeforeUnmount(() => {
  size?.disconnect()
  window.removeEventListener('scroll', schedule)
  window.removeEventListener('resize', schedule)
  cancelAnimationFrame(frame)
})
</script>

<template>
  <aside class="sticky top-16 -mx-1 hidden max-h-[calc(100dvh-4rem)] self-start overflow-y-auto overscroll-contain px-1 py-14 xl:block">
    <h2 class="pb-3 text-caption font-medium text-faint">{{ ui.docs.onThisPage }}</h2>
    <nav ref="list" :aria-label="ui.docs.onThisPage" class="relative flex flex-col border-l border-border text-ui">
      <span v-if="marker" aria-hidden="true" class="absolute top-0 -left-px w-px bg-foreground transition-[translate,height] duration-200 ease-(--ease-out) motion-reduce:transition-none" :style="marker" />
      <a v-for="[hash, title] in items" :key="hash" :data-toc="hash" :href="'#' + hash" :aria-current="active === hash ? 'location' : undefined"
        class="block py-1 pl-3 transition-colors duration-150 motion-reduce:transition-none" :class="active === hash ? 'text-foreground' : 'text-muted-foreground hover:text-foreground'">{{ title }}</a>
    </nav>
    <a class="link mt-5 inline-flex items-center gap-1.5 text-caption" href="#main"><ArrowUp :size="12" /> {{ ui.docs.backToTop }}</a>
  </aside>
</template>
