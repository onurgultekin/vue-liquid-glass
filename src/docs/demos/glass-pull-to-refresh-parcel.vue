<script setup lang="ts">
import { ref } from 'vue'
import { Check, PackageOpen, Truck } from '@lucide/vue'
import { GlassPullToRefresh } from 'nuxt-vue-liquid-glass'

const attempts = ref(0)
const problem = ref('')
const steps = ['Order received', 'On the way', 'Out for delivery', 'Delivered']
const step = ref(1)

async function track() {
  await new Promise(resolve => setTimeout(resolve, 950))
  // Simulate a dropped connection on the first request.
  if (++attempts.value === 1) throw new Error('Offline. Tap the button to try again.')
  problem.value = ''
  step.value = (step.value + 1) % steps.length
}
</script>

<template>
  <GlassPullToRefresh class="w-full max-w-[356px] rounded-[26px] bg-[#ffb983] text-[#351823] shadow-lg shadow-orange-950/15"
    style="background-image:linear-gradient(115deg,#ffe2b7 20%,#ff875e 90%)"
    :on-refresh="track" :labels="{ error: 'Tracking failed', retry: 'Retry tracking' }"
    aria-label="Delivery details" @error="problem = $event instanceof Error ? $event.message : 'Try again'">
    <template #heading>
      <h3 class="text-xl font-bold tracking-tight">Delivery</h3>
    </template>

    <div class="m-2 mt-0 rounded-[20px] bg-[#fff9f0] p-4">
      <div class="flex items-center justify-between gap-1">
        <span class="font-mono text-[11px] tracking-widest">PKG 08247</span>
        <component :is="step === 3 ? PackageOpen : Truck" aria-hidden="true" :size="23" />
      </div>
      <h4 class="mt-4 text-xl leading-tight font-semibold tracking-tight">{{ steps[step] }}</h4>
      <ol class="my-3 flex items-center" aria-label="Delivery progress">
        <li v-for="(name, i) in steps" :key="name" :aria-current="i === step ? 'step' : undefined"
          class="flex grow items-center first:grow-0">
          <div v-if="i" class="h-0.5 grow" :class="i <= step ? 'bg-[#de4516]' : 'bg-[#eadfd4]'" />
          <span class="grid size-5 place-items-center rounded-full" :class="i <= step ? 'bg-[#c2370e] text-white' : 'bg-[#eadfd4]'">
            <Check v-if="i <= step" aria-hidden="true" :size="13" :stroke-width="3" />
            <span class="sr-only">{{ name }}</span>
          </span>
        </li>
      </ol>
      <p class="min-h-10 text-xs leading-5 font-medium" :class="problem ? 'text-red-800' : 'text-[#6b554b]'">
        {{ problem || (attempts ? 'Tracking is back online.' : 'The first update will go offline. Retry to reconnect.') }}
      </p>
      <div aria-hidden="true" class="mt-3 h-6 opacity-75"
        style="background:repeating-linear-gradient(90deg,currentColor 0 2px,transparent 2px 4px,currentColor 4px 5px,transparent 5px 8px,currentColor 8px 13px,transparent 13px 15px,currentColor 15px 16px,transparent 16px 18px)" />
    </div>
  </GlassPullToRefresh>
</template>
