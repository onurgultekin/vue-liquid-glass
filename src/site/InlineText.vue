<script setup lang="ts">
defineProps<{ text: string }>()
</script>

<template>
  <template v-for="(p, index) in text.split(/(`[^`]+`|\*\*[^*]+\*\*)/g)" :key="index">
    <code v-if="p.startsWith('`')" class="rounded-md bg-muted px-1 py-px text-[0.88em] wrap-anywhere text-foreground">{{ p.slice(1, -1) }}</code>
    <strong v-else-if="p.startsWith('**')" class="font-medium text-foreground">{{ p.slice(2, -2) }}</strong>
    <template v-else>{{ p }}</template>
  </template>
</template>
