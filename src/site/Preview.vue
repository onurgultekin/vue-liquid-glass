<script setup lang="ts">
import { demos } from '../docs/demos'
import { setGlassTempo } from '../components/liquid-glass/engine'
import CodeBlock from './CodeBlock.vue'
import { useSite } from './useSite'

const props = defineProps<{ id: string; tile?: boolean; tempo?: boolean }>()
const demo = computed(() => demos[props.id]!)
const { ui } = useSite()
const code = ref(false)
const quick = ref(false)
const source = computed(() => quick.value
  ? demo.value.source.replace(/<Glass[A-Za-z]+/, '$& tempo="quick"')
  : demo.value.source)
const stage = ref<HTMLElement>()
const visible = ref(!props.tile || props.id === 'glass-button-clear')
const previewId = useId()
let observer: IntersectionObserver | undefined
onMounted(() => {
  if (visible.value || !stage.value) return
  // Keep the first tile ready for the landing sweep. Mount the others near the viewport, once.
  observer = new IntersectionObserver(entries => {
    if (entries.some(entry => entry.isIntersecting)) {
      visible.value = true
      observer?.disconnect()
    }
  }, { rootMargin: '75% 0px' })
  observer.observe(stage.value)
})
onBeforeUnmount(() => {
  observer?.disconnect()
  if (quick.value) setGlassTempo('default')
})
watch(quick, value => setGlassTempo(value ? 'quick' : 'default'))

function switchTab(event: KeyboardEvent) {
  if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)) return
  event.preventDefault()
  code.value = event.key === 'Home' ? false : event.key === 'End' ? true : !code.value
  const buttons = (event.currentTarget as HTMLElement).querySelectorAll('button')
  buttons[code.value ? 1 : 0].focus()
}
</script>

<template>
  <div v-if="tile" ref="stage" :data-demo="id" class="tile-stage flex w-full flex-1 items-center justify-center pt-16 pb-2 sm:pt-24 sm:pb-6"
    :class="id === 'glass-button-clear' ? 'min-h-[360px] px-5 sm:min-h-[520px] sm:px-6' :
      id === 'glass-carousel-basic' ? 'min-h-[320px] sm:min-h-[460px]' : 'min-h-[280px] px-5 sm:min-h-[420px] sm:px-6'">
    <component :is="demo.component" v-if="visible" />
  </div>
  <div v-else class="min-w-0 overflow-hidden rounded-2xl border border-border bg-background">
    <div class="flex h-11 items-center gap-1 border-b border-border px-2">
      <div role="tablist" :aria-label="ui.code.example" class="inline-flex items-center gap-0.5" @keydown="switchTab">
        <button v-for="v in [false, true]" :id="previewId + '-tab-' + v" :key="String(v)" role="tab"
          class="h-7 rounded-md px-2.5 text-ui whitespace-nowrap transition-colors duration-150 hover:text-foreground"
          :class="code === v ? 'bg-muted font-medium' : 'text-muted-foreground'"
          :aria-controls="previewId + '-panel-' + v" :aria-selected="code === v" :tabindex="code === v ? 0 : -1" @click="code = v">
          {{ v ? ui.code.code : ui.code.preview }}
        </button>
      </div>
      <span class="ml-auto truncate pr-2 font-mono text-micro text-muted-foreground" :class="{ 'max-sm:hidden': tempo }">{{ id }}.vue</span>
      <button v-if="tempo" role="switch" :aria-checked="quick" :title="ui.tempo.quickHint" class="flex items-center gap-2 pr-1 text-ui max-sm:ml-auto" @click="quick = !quick">
        {{ ui.tempo.quick }}
        <span class="flex h-5 w-8 shrink-0 rounded-full p-0.5 transition-colors" :class="quick ? 'bg-[#ff9500]' : 'bg-foreground/20'">
          <span class="size-4 rounded-full bg-white shadow-xs motion-safe:transition-transform" :class="{ 'translate-x-3': quick }" />
        </span>
      </button>
    </div>
    <!-- Keep the example mounted while reading code so interactions survive tab changes. -->
    <div v-show="!code" :id="previewId + '-panel-false'" role="tabpanel" :aria-labelledby="previewId + '-tab-false'" tabindex="0"
      :data-demo="id" class="demo-stage relative flex min-h-[340px] items-center justify-center bg-stage p-6 focus-visible:outline-offset-[-2px] sm:p-12">
      <component :is="demo.component" />
    </div>
    <div v-show="code" :id="previewId + '-panel-true'" role="tabpanel" :aria-labelledby="previewId + '-tab-true'">
      <CodeBlock v-if="code" :code="source" />
    </div>
  </div>
</template>
