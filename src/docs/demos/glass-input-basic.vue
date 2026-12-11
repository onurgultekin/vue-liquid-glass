<script setup lang="ts">
import { ref, watch } from 'vue'
import { Mail } from '@lucide/vue'
import { Field, FieldLabel } from '@ui-sdk/vue/field'
import { GlassButton, GlassInput, GlassInputError, followGlass } from 'nuxt-vue-liquid-glass'

const subscribed = ref(false)
const missing = ref(false)
const mismatch = ref(false)
const button = ref<HTMLElement>()
watch(() => missing.value || mismatch.value, () => {
  if (button.value) followGlass(button.value)
}, { flush: 'post' })

// The grid makes the refraction visible against a plain background.
const rows = 7
function fade(i: number) {
  const x = (i % 13 - 6) / 6.5
  const y = (Math.floor(i / 13) - (rows - 1) / 2) / (rows / 2)
  return Math.min(1, Math.max(0, (1 - Math.hypot(x, y)) / 0.45))
}
</script>

<template>
  <div class="relative isolate flex h-[24rem] w-full max-w-xl items-center justify-center">
    <form class="flex w-full max-w-md flex-col gap-2 sm:flex-row sm:items-center" @submit.prevent="subscribed = true">
      <div class="relative min-w-0 sm:flex-1">
        <div aria-hidden="true" class="absolute top-1/2 left-1/2 -z-10 grid -translate-x-1/2 -translate-y-1/2 grid-cols-[repeat(13,40px)]">
          <span v-for="i in 13 * rows" :key="i" class="relative size-10" :style="{ opacity: fade(i - 1) }">
            <span class="absolute inset-x-0 top-0 h-px bg-black/10 dark:bg-white/10" />
            <span class="absolute inset-y-0 left-0 w-px bg-black/10 dark:bg-white/10" />
          </span>
        </div>
        <Field name="email" class="relative">
          <FieldLabel class="absolute bottom-full mb-2 px-4 text-sm font-medium text-neutral-900 dark:text-white">Email</FieldLabel>
          <GlassInput size="lg" type="email" required autocomplete="email" placeholder="you@example.com"
            class="w-full" :clearable="false" @value-change="subscribed = false">
            <template #start><Mail /></template>
          </GlassInput>
          <div class="absolute inset-x-0 top-full mt-2">
            <GlassInputError match="valueMissing" @shown-change="missing = $event">
              Enter your email address.
            </GlassInputError>
            <GlassInputError match="typeMismatch" @shown-change="mismatch = $event">
              Enter a valid email address.
            </GlassInputError>
          </div>
        </Field>
      </div>
      <div ref="button" class="max-sm:self-center transition-transform duration-[250ms] ease-[cubic-bezier(0.2,0.8,0.2,1)] motion-reduce:transition-none"
        :class="{ 'max-sm:translate-y-11': missing || mismatch }">
        <GlassButton type="submit" size="lg" material="tinted" class="bg-[#007AFF] text-white dark:bg-[#0A84FF]">
          {{ subscribed ? 'Subscribed' : 'Subscribe' }}
        </GlassButton>
      </div>
    </form>
  </div>
</template>
