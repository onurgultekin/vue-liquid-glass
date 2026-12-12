<script setup lang="ts">
import { ref } from 'vue'
import { RotateCcw, Square } from '@lucide/vue'
import { GlassNumberPad } from 'nuxt-vue-liquid-glass'

const tempo = ref('96')
const playing = ref(false)
const error = ref(false)
function start(value: string) {
  error.value = Number(value) < 30 || Number(value) > 240
  playing.value = !error.value
}
function stopOrClear() {
  if (playing.value) playing.value = false
  else {
    tempo.value = ''
    error.value = false
  }
}
</script>

<template>
  <div data-theme="dark" class="tempo relative isolate grid w-full max-w-[344px] justify-items-center overflow-hidden rounded-[22px] bg-[#191614] px-3 py-4 text-[#fff1dd] [--glass-number-accent:#c83515]">
    <svg aria-hidden="true" class="absolute inset-0 -z-10 size-full" viewBox="0 0 344 388" preserveAspectRatio="xMidYMid slice">
      <g fill="none" stroke="#f9642f" stroke-width="2" transform="rotate(-22 200 200)">
        <ellipse v-for="n in 32" :key="n" cx="188" :cy="66 + n * 9" rx="246" ry="70" />
      </g>
    </svg>
    <div class="flex w-full max-w-72 items-center justify-between gap-1 rounded-full bg-[#191614] px-1">
      <h4 class="pl-2 text-xs font-semibold">Visual beat</h4>
      <button type="button" :aria-label="playing ? 'Stop beat' : 'Clear tempo'" class="grid size-11 shrink-0 cursor-pointer place-items-center rounded-full bg-[#ff6733] text-black" @click="stopOrClear">
        <Square v-if="playing" class="size-3 fill-current" />
        <RotateCcw v-else class="size-4" />
      </button>
    </div>
    <GlassNumberPad v-model="tempo" mode="integer" :max-length="3" aria-label="Tempo" submit-label="Start beat" backdrop=".tempo"
      @submit="start" @value-change="playing = error = false">
      <template #display="{ text }">
        <div class="mt-1 flex flex-col items-center justify-center gap-1 rounded-3xl bg-[#191614] py-2">
          <output class="text-4xl leading-none font-semibold tracking-tighter tabular-nums">{{ text || '—' }} <span class="text-sm tracking-normal">BPM</span></output>
          <p role="status" class="flex items-center gap-2 text-xs font-medium text-[#ffbca0]">
            <span aria-hidden="true" class="size-2 rounded-full bg-[#ff6733]" :class="{ ticking: playing }"
              :style="playing ? { animationDuration: 60 / Number(tempo) + 's' } : {}" />
            {{ error ? 'Use 30–240 BPM' : playing ? 'Playing' : '30–240 BPM' }}
          </p>
        </div>
      </template>
    </GlassNumberPad>
  </div>
</template>

<style scoped>
@media (prefers-reduced-motion: no-preference) {
  .ticking { animation: beat ease-out infinite }
  @keyframes beat {
    from { transform: scale(1.7); box-shadow: 0 0 6px #ff6733 }
    65%, to { transform: scale(1) }
  }
}
</style>
