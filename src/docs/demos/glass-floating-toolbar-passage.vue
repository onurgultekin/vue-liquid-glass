<script setup lang="ts">
import { computed, h, ref } from 'vue'
import { Eraser, Highlighter, TextSelect, Underline } from '@lucide/vue'
import { GlassFloatingToolbar, type GlassFloatingToolbarContext } from 'nuxt-vue-liquid-glass'

const text = 'We waited for the last train to pass. Then the sky went quiet, and a silver thread appeared between the pine trees.'
const passage = ref<HTMLElement>()
const tools = [
  { value: 'highlight', label: 'Highlight', icon: h(Highlighter) },
  { value: 'underline', label: 'Underline', icon: h(Underline) },
  { value: 'erase', label: 'Remove mark', icon: h(Eraser) },
]
const marks = ref<string[]>(Array(text.length).fill(''))
const runs = computed(() => {
  const result: { start: number; mark: string; text: string }[] = []
  marks.value.forEach((mark, i) => {
    if (i === 0 || marks.value[i - 1] !== mark) result.push({ start: i, mark, text: '' })
    result[result.length - 1].text += text[i]
  })
  return result
})

function selectPassage() {
  const range = document.createRange()
  range.selectNodeContents(passage.value!)
  const selection = window.getSelection()!
  selection.removeAllRanges()
  selection.addRange(range)
}
function annotate(action: string, context: GlassFloatingToolbarContext) {
  if (context.type !== 'selection') return
  // Offsets can cross several existing marks. Count from the start of the paragraph.
  const prefix = context.range.cloneRange()
  prefix.selectNodeContents(passage.value!)
  prefix.setEnd(context.range.startContainer, context.range.startOffset)
  const start = prefix.toString().length
  marks.value.fill(action === 'erase' ? '' : action, start, start + context.text.length)
  window.getSelection()?.removeAllRanges()
}
</script>

<template>
  <div class="page">
    <div class="sky" aria-hidden="true">
      <svg viewBox="0 0 440 112" preserveAspectRatio="xMidYMid slice" class="size-full">
        <path fill="#fff5cd" d="M226 16a23 23 0 1 0 22 32 24 24 0 0 1-22-32" />
        <g fill="#fff">
          <circle v-for="n in 42" :key="n" :cx="(n*57)%440" :cy="(n*n*7)%88+1" :r="(n%3+1)*.5" opacity=".8" />
          <path d="M162 25q0 8 6 8-6 0-6 8 0-8-6-8 6 0 6-8M284 40q0 6 5 6-5 0-5 6 0-6-5-6 5 0 5-6" />
        </g>
        <path fill="#785c99" d="M0 65 63 40 124 74 141 67 198 86 261 60 278 67 344 31 440 57V112H0Z" />
        <path fill="#423865" d="M0 43Q168 70 243 98L362 59 440 72V112H0Z" />
        <g fill="#222246">
          <path d="M0 56Q200 136 440 58V112H0Z" />
          <path v-for="n in 31" :key="n" d="M0 0-9 26-5 26-14 42H14L5 26H9Z"
            :transform="'translate('+(n*15-20)+' '+Math.round(36+Math.sin(n/10)*41-n%4*6)+') scale('+(1+n%4*.22)+')'" />
        </g>
      </svg>
    </div>
    <GlassFloatingToolbar :items="tools" aria-label="Annotate passage" backdrop=".page" @action="annotate">
      <p ref="passage" class="passage"><span v-for="run in runs" :key="run.start" :class="run.mark">{{ run.text }}</span></p>
      <div class="foot">
        <span>VIII</span>
        <button type="button" @click="selectPassage"><TextSelect :size="16" aria-hidden="true" /> Select passage</button>
      </div>
    </GlassFloatingToolbar>
  </div>
</template>

<style scoped>
.page { container-type: inline-size; width: 100%; max-width: 440px; border-radius: 22px; overflow: clip; background: #fffaf1; color: #242043; box-shadow: 0 16px 36px #1d102f24 }
.sky { height: 104px; background: linear-gradient(165deg,#191e53 5%,#6f63c5 48%,#ffc199 87%); user-select: none }
.passage { padding: 5% 7%; font: clamp(18px, 5.2cqw, 23px)/1.49 Georgia, serif; letter-spacing: -.015em; user-select: text; -webkit-user-select: text; cursor: text }
.passage ::selection { background-color: #bbccff; color: #171537 }
.highlight { background: #ffdf72; color: #312345 }
.underline { text-decoration: 2px underline #9666ed; text-underline-offset: .18em }
.foot { display: flex; justify-content: space-between; align-items: center; margin: 0 7%; border-top: 1px solid #54467438; padding-block: 8px; user-select: none }
.foot span { font: italic 14px Georgia, serif; color: #665580 }
.foot button { display: inline-flex; align-items: center; gap: 6px; min-height: 44px; font-size: 13px; color: #58379b; font-weight: 600; cursor: pointer }
.foot button:hover { text-decoration: underline }
</style>
