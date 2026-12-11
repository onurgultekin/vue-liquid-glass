<script setup lang="ts">
import { ref } from 'vue'
import { GlassTabs } from 'nuxt-vue-liquid-glass'

const view = ref('Inbox')
const options = ['Inbox', 'Sent', 'Drafts'].map(value => ({ value, label: value }))
</script>

<template>
  <GlassTabs v-model="view" orientation="vertical" aria-label="Folders" :options="options" />
</template>
