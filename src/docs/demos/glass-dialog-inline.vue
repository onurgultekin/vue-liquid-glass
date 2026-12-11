<script setup lang="ts">
import { GlassDialog, GlassDialogTrigger, GlassDialogContent, GlassDialogTitle, GlassDialogDescription, GlassDialogFooter, GlassDialogClose } from 'nuxt-vue-liquid-glass'
</script>

<template>
  <div class="relative grid h-96 w-full place-items-center overflow-hidden rounded-3xl bg-sky-500">
    <GlassDialog modal="trap-focus">
      <GlassDialogTrigger>Share This Album</GlassDialogTrigger>
      <GlassDialogContent :inline="true">
        <GlassDialogTitle>Share This Album</GlassDialogTitle>
        <GlassDialogDescription>Anyone with the link can see all 8 photos.</GlassDialogDescription>
        <GlassDialogFooter>
          <GlassDialogClose>Not Now</GlassDialogClose>
          <GlassDialogClose variant="solid">Share</GlassDialogClose>
        </GlassDialogFooter>
      </GlassDialogContent>
    </GlassDialog>
  </div>
</template>
