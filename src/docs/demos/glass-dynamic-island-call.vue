<script setup lang="ts">
import { nextTick, ref } from 'vue'
import { Mic, MicOff, Phone, PhoneIncoming } from '@lucide/vue'
import { GlassDynamicIsland } from 'nuxt-vue-liquid-glass'

const state = ref<'ringing' | 'connected' | 'ended'>('ringing')
const muted = ref(false)
const action = ref<HTMLButtonElement>()
function change(value: typeof state.value) {
  muted.value = false
  state.value = value
  nextTick(() => action.value?.focus({ preventScroll: true }))
}
</script>

<template>
  <div data-bleed data-call class="@container w-full max-w-[406px] px-3">
    <div class="flex h-28 items-start">
      <GlassDynamicIsland default-expanded mode="notification" title="Alex Rowe" backdrop="[data-call]"
        :description="state === 'connected' ? muted ? 'Muted' : 'Connected' : state === 'ringing' ? 'Incoming call' : 'Call ended'">
        <template #icon>
          <span class="grid size-full place-items-center rounded-full bg-gradient-to-b from-[#93a7cd] to-[#52668f] text-[15px] font-medium">AR</span>
        </template>
        <template #actions>
          <div class="flex items-center gap-3 @max-[290px]:gap-1.5">
            <button v-if="state === 'ended'" ref="action" type="button" aria-label="Try again"
              class="grid size-12 cursor-pointer place-items-center rounded-full bg-[#34c759] @max-[290px]:size-9" @click="change('ringing')">
              <PhoneIncoming class="size-1/2" aria-hidden="true" />
            </button>
            <template v-else>
              <button type="button" :aria-label="state === 'ringing' ? 'Decline' : 'End call'"
                class="grid size-12 cursor-pointer place-items-center rounded-full bg-[#ff383d] hover:brightness-110 @max-[290px]:size-9" @click="change('ended')">
                <Phone class="size-1/2 rotate-[135deg]" fill="currentColor" aria-hidden="true" />
              </button>
              <button v-if="state === 'ringing'" ref="action" type="button" aria-label="Answer"
                class="grid size-12 cursor-pointer place-items-center rounded-full bg-[#34c759] hover:brightness-110 @max-[290px]:size-9" @click="change('connected')">
                <Phone class="size-1/2" fill="currentColor" aria-hidden="true" />
              </button>
              <button v-else ref="action" type="button" aria-label="Mute" :aria-pressed="muted"
                class="grid size-12 cursor-pointer place-items-center rounded-full bg-white/20 aria-pressed:bg-white aria-pressed:text-neutral-950 @max-[290px]:size-9" @click="muted = !muted">
                <component :is="muted ? MicOff : Mic" aria-hidden="true" class="size-1/2" />
              </button>
            </template>
          </div>
        </template>
      </GlassDynamicIsland>
    </div>
    <div aria-hidden="true" class="mx-1.5 space-y-2 text-sm leading-5">
      <p class="w-fit max-w-[80%] rounded-[20px] rounded-bl-md bg-white px-4 py-2 text-[#24242a] dark:bg-[#34343b] dark:text-white">I’m near the terminal.</p>
      <p class="ms-auto w-fit max-w-[80%] rounded-[20px] rounded-br-md bg-[#0674e8] px-4 py-2 text-white">Can you call me?</p>
    </div>
  </div>
</template>
