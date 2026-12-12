<script setup lang="ts">
import { ref } from 'vue'
import { LockKeyhole, LockKeyholeOpen, RotateCcw } from '@lucide/vue'
import { GlassNumberPad } from 'nuxt-vue-liquid-glass'

const pin = ref('')
const entered = ref(false)
const wrong = ref(false)

function check(code: string) {
  entered.value = code === '0216'
  wrong.value = !entered.value
  pin.value = ''
}
function reset() {
  pin.value = ''
  wrong.value = entered.value = false
}
</script>

<template>
  <div data-theme="dark" class="lodge relative isolate grid w-full max-w-[336px] justify-items-center overflow-hidden rounded-[32px] bg-[#091b39] px-3 pt-4 pb-5 text-white [--glass-number-accent:#08786d]">
    <svg aria-hidden="true" class="absolute inset-0 -z-10 size-full" viewBox="0 0 336 380" preserveAspectRatio="none">
      <circle v-for="n in 48" :key="n" :cx="(n * 127) % 336" :cy="(n * n * 17) % 181" :r="n % 3 ? .65 : 1.1" fill="#cefff9" />
      <path d="M0 204l54-36 9 5 40-20 19 6 44-24 63 50 33-3 74-23v221H0Z" fill="#517fb2" />
      <path d="M100 155l22 4 44-24 63 50-59-28-9 4-1-14-30 19Z" fill="#c3e6ed" />
      <path d="M0 160l47 31 43 10 65 26 47-20 30-16 34-6 70-46v241H0Z" fill="#125070" />
      <path d="M0 186q60 9 165 69l106-28 65-44v197H0Z" fill="#10304e" />
      <path v-for="n in 40" :key="'pine' + n" :transform="'translate(' + n * 9 + ' ' + (253 - 43 * Math.cos(n / 6)) + ') scale(1 ' + (1 + n % 4 / 3) + ')'"
        fill="#081a32" d="M0 0l-6 13 3-1-6 12 4-1-8 15 11-3v18h4V35l11 3-8-15 4 1-6-12 3 1Z" />
      <path fill="#081a32" d="M0 264q88 38 156 75l94-33 86-47v121H0Z" />
    </svg>
    <div class="flex w-full max-w-72 items-center justify-between gap-1">
      <div class="pl-1">
        <h4 class="flex items-center gap-2 text-lg font-semibold tracking-tight">
          <component :is="entered ? LockKeyholeOpen : LockKeyhole" aria-hidden="true" class="size-4" /> Cabin 07
        </h4>
        <p role="status" class="text-[13px] font-medium text-[#bdfff1]">
          {{ entered ? 'Welcome in' : wrong ? 'Try again · 0216' : 'Demo PIN · 0216' }}
        </p>
      </div>
      <button type="button" aria-label="Reset demo" class="grid size-11 shrink-0 cursor-pointer place-items-center rounded-full bg-white/10 hover:bg-white/20" @click="reset">
        <RotateCcw class="size-[18px]" />
      </button>
    </div>
    <GlassNumberPad v-model="pin" aria-label="Cabin PIN" submit-label="Enter cabin" backdrop=".lodge"
      :disabled="entered" @submit="check" @value-change="wrong = false">
      <template #display="{ length }">
        <output class="flex h-11 items-center justify-center gap-4">
          <span class="sr-only">{{ length }} of 4 digits</span>
          <span v-for="n in 4" :key="n" aria-hidden="true" class="size-3 rounded-full border-2 border-white shadow-sm motion-safe:transition-all"
            :class="entered || length >= n ? 'bg-white motion-safe:scale-110' : 'bg-black/25'" />
        </output>
      </template>
    </GlassNumberPad>
  </div>
</template>

<style scoped>
.lodge {
  background-image:
    linear-gradient(#091530 1%, transparent 39%),
    radial-gradient(ellipse 90% 32% at 22% 15%, transparent 48%, #37ffbf92 62%, transparent 80%),
    radial-gradient(ellipse 110% 52% at 99% -7%, #0c2351 52%, #2485b7 68%, #35ddcb 77%, transparent 82%),
    linear-gradient(155deg, #051d55 19%, #1251a1 26%, #cf99f3 55%);
}
</style>
