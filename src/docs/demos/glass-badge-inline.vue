<script setup lang="ts">
import { GlassBadge } from 'nuxt-vue-liquid-glass'

const plans = [
  { name: 'Starter', price: '$0', note: 'One project, community support' },
  { name: 'Team', price: '$24', note: 'Unlimited projects, shared library', badge: 'Popular' },
  { name: 'Scale', price: '$96', note: 'Audit log, SSO and priority support' },
]
</script>

<template>
  <ul class="flex w-full max-w-md flex-col gap-2">
    <li
      v-for="plan in plans"
      :key="plan.name"
      class="relative flex items-center gap-4 rounded-2xl bg-white px-5 py-4 dark:bg-neutral-800"
    >
      <span class="min-w-0 flex-1">
        <span class="flex items-center gap-2.5">
          <span class="text-[17px] font-semibold tracking-tight text-neutral-900 dark:text-white">{{ plan.name }}</span>
          <GlassBadge v-if="plan.badge" class="w-[72px] bg-violet-600" dot-color="#c4b5fd">
            {{ plan.badge }}
          </GlassBadge>
        </span>
        <span class="mt-0.5 block text-sm text-neutral-500 dark:text-neutral-400">{{ plan.note }}</span>
      </span>
      <span class="text-xl font-semibold tracking-tight text-neutral-900 tabular-nums dark:text-white">{{ plan.price }}</span>
    </li>
  </ul>
</template>
