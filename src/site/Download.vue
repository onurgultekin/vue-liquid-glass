<script setup lang="ts">
import { Download } from '@lucide/vue'
import { useSite } from './useSite'

const { locale, link } = useSite()
const { archive } = useRuntimeConfig().public
</script>

<template>
  <a v-if="archive" :href="archive" download class="chrome-button bg-foreground px-4 py-2 text-background hover:bg-foreground/80">
    <Download :size="16" /> {{ locale === 'tr' ? 'Vue paketini indir' : 'Download Vue package' }} (.tgz)
  </a>
  <NuxtLink v-else :to="link('/docs/installation')" class="chrome-button bg-foreground px-4 py-2 text-background hover:bg-foreground/80">
    {{ locale === 'tr' ? 'Yerel paket oluştur' : 'Build a local package' }}
  </NuxtLink>
</template>
