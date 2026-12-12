<script setup lang="ts">
import { ref } from 'vue'
import { Flower2, RotateCcw } from '@lucide/vue'
import { GlassNumberPad } from 'nuxt-vue-liquid-glass'

const amount = ref('12.5')
const stems = ref<number>()

function count(value: string) {
  const [euros, cents = ''] = value.split('.')
  stems.value = Math.floor((Number(euros) * 100 + Number(cents.padEnd(2, '0'))) / 250)
}
</script>

<template>
  <div class="flower-stall relative isolate grid w-full max-w-[344px] justify-items-center overflow-hidden rounded-[28px] bg-[#e1d8ff] px-3 py-4 text-[#301843] [--glass-number-accent:#6134aa]">
    <svg aria-hidden="true" class="absolute inset-0 -z-10 size-full" viewBox="0 0 340 440" preserveAspectRatio="xMidYMax slice">
      <g fill="none" stroke="#266341" stroke-width="7">
        <path d="M81 450Q104 263 9 140M328 216Q236 283 229 440M208 450Q153 393 192 312" />
      </g>
      <path fill="#408344" d="M233 397Q213 275 343 298Q323 401 233 397M86 372Q-7 371-3 256Q97 273 86 372M94 330Q145 299 147 232Q77 235 94 330" />
      <g v-for="(flower, index) in ['translate(14 133)', 'translate(328 189) scale(1.1)', 'translate(186 330) scale(.8)']" :key="flower" :transform="flower">
        <ellipse v-for="p in 10" :key="p" cx="0" cy="40" rx="15" ry="35" :transform="'rotate(' + p * 36 + ')'" :fill="index === 1 ? '#ff8962' : '#fffdec'" />
        <circle r="25" fill="#ffba32" />
        <circle r="16" fill="none" stroke="#cf750b" stroke-width="3" stroke-dasharray="1 4" />
      </g>
    </svg>
    <div class="flex w-full max-w-72 items-center justify-between gap-1">
      <div class="pl-1">
        <h4 class="flex items-center gap-1.5 text-sm font-semibold"><Flower2 aria-hidden="true" class="size-4" /> Bouquet</h4>
        <p role="status" class="mt-0.5 text-xs font-medium">
          {{ stems == null ? '€2,50 per stem' : stems + (stems === 1 ? ' stem' : ' stems') }}
        </p>
      </div>
      <button type="button" aria-label="Clear budget" class="grid size-11 cursor-pointer place-items-center rounded-full bg-white/60 hover:bg-white"
        @click="amount = ''; stems = undefined"><RotateCcw class="size-4" /></button>
    </div>
    <GlassNumberPad v-model="amount" aria-label="Bouquet budget" mode="decimal" :max-length="6" :precision="2" decimal-separator=","
      submit-label="Count stems" backdrop=".flower-stall" @submit="count" @value-change="stems = undefined">
      <template #display="{ text }">
        <output class="my-1 self-center justify-self-center rounded-full bg-[#e1d8ff]/90 px-2 text-[clamp(28px,8vw,40px)] leading-tight font-semibold tracking-[-.05em] tabular-nums">
          €{{ text || '0' }}
        </output>
      </template>
    </GlassNumberPad>
  </div>
</template>
