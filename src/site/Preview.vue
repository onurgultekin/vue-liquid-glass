<script setup lang="ts">
import { demos } from '../docs/demos'
import { glassTempo, setGlassTempo } from '../components/liquid-glass/engine'
import CodeBlock from './CodeBlock.vue'
import { useSite } from './useSite'

const props = defineProps<{ id: string; tile?: boolean; tempo?: boolean }>()
const demo = computed(() => demos[props.id]!)
const { ui } = useSite()
const code = ref(false)
const quick = ref(false)
const stage = ref<HTMLElement>()
const visible = ref(!props.tile)
const grid = computed(() => /^glass-(button-(clear|group)|select|dropdown-menu|menu|popover|input|search|dialog|accordion|toast)/.test(props.id))
function fade(i: number) {
  return Math.max(0, Math.min(1, (1 - Math.hypot((i % 13 - 6) / 6.5, (Math.floor(i / 13) - 3) / 3.5)) / 0.45))
}

let observer: IntersectionObserver | undefined
onMounted(() => {
  if (!props.tile || !stage.value) return
  // Limit simultaneous WebGL contexts on the component index.
  observer = new IntersectionObserver(entries => {
    visible.value = entries.some(entry => entry.isIntersecting)
  }, { rootMargin: '200px 0px' })
  observer.observe(stage.value)
})
onBeforeUnmount(() => {
  observer?.disconnect()
  if (quick.value && glassTempo() === 'quick') setGlassTempo('default')
})
watch(quick, value => setGlassTempo(value ? 'quick' : 'default'))
</script>

<template>
  <div class="min-w-0">
    <div v-if="!tile" class="mb-3 flex flex-wrap items-center justify-between gap-3 text-caption">
      <div class="flex gap-1 rounded-full border border-border p-1">
        <button v-for="v in [false, true]" :key="String(v)" class="press rounded-full px-3 py-1.5" :class="code === v ? 'bg-muted font-medium' : 'text-muted-foreground'" :aria-pressed="code === v" @click="code = v">
          {{ v ? ui.code.code : ui.code.preview }}
        </button>
      </div>
      <button v-if="tempo" class="chrome-button border border-border px-3 text-caption" :aria-pressed="quick" @click="quick = !quick">
        {{ ui.tempo.label }} · {{ quick ? ui.tempo.quick : ui.tempo.default }}
      </button>
    </div>
    <CodeBlock v-if="code" :title="id + '.vue'" :code="demo.source" />
    <div v-else ref="stage" :data-demo="id" class="relative isolate flex w-full items-center justify-center overflow-clip rounded-3xl bg-stage"
      :class="tile ? 'h-56' : 'min-h-80 px-3 py-10 sm:px-6'">
      <div v-if="grid" aria-hidden="true" class="absolute top-1/2 left-1/2 -z-10 grid -translate-x-1/2 -translate-y-1/2 grid-cols-[repeat(13,40px)]">
        <div v-for="n in 91" :key="n" class="size-10 border-t border-l border-black/10 dark:border-white/10" :style="{ opacity: fade(n - 1) }" />
      </div>
      <div v-if="visible" class="flex min-w-0 items-center justify-center" :class="tile ? 'w-[145%] shrink-0 scale-[0.64]' : 'w-full'">
        <component :is="demo.component" />
      </div>
    </div>
  </div>
</template>
