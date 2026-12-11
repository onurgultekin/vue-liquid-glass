<script setup lang="ts">
import {
  GlassCarousel,
  GlassCarouselSlides,
  GlassCarouselItem,
  GlassCarouselControls,
  GlassCarouselPlay,
  GlassCarouselIndicators,
} from 'nuxt-vue-liquid-glass'

const BACKDROPS = [
  { wall: 'bg-[#F6EDDC]', table: 'bg-[#EADCC2]', plate: 'bg-[#FBF7EC]' },
  { wall: 'bg-[#B5302F]', table: 'bg-[#9E2828]', plate: 'bg-[#CC4A45]' },
  { wall: 'bg-[#CFE5EE]', table: 'bg-[#B9D5E1]', plate: 'bg-[#E8F3F7]' },
  { wall: 'bg-[#26262A]', table: 'bg-[#1B1B1D]', plate: 'bg-[#3A3A3F]' },
  { wall: 'bg-[#F4D58D]', table: 'bg-[#E8C26E]', plate: 'bg-[#FAE6B4]' },
  { wall: 'bg-[#0F3D26]', table: 'bg-[#0B301E]', plate: 'bg-[#1B5236]' },
  { wall: 'bg-[#F7CFCB]', table: 'bg-[#EFBAB5]', plate: 'bg-[#FBE3E0]' },
]
</script>

<template>
  <div data-bleed class="flex w-full items-center justify-center py-6">
    <GlassCarousel aria-label="Not just a fruit" :interval="3000" :default-page="2" slide-size="min(72cqw, 308px)">
      <GlassCarouselSlides bend>
        <GlassCarouselItem v-for="backdrop in BACKDROPS" :key="backdrop.wall">
          <article class="grid gap-3">
            <div class="aspect-square overflow-hidden rounded-[20px]">
              <div class="relative size-full" :class="backdrop.wall">
                <span class="absolute inset-x-0 bottom-0 h-[30%]" :class="backdrop.table" />
                <span class="absolute bottom-[19%] left-[14%] h-[10%] w-[72%] rounded-[50%]" :class="backdrop.plate" />
                <span class="absolute bottom-[24%] left-[11%] aspect-[2/1] w-[78%]">
                  <span class="absolute inset-0 rounded-b-full bg-[#1F6B3F]" />
                  <span class="absolute inset-x-[3%] top-0 bottom-[6%] rounded-b-full bg-[#7DB85A]" />
                  <span class="absolute inset-x-[5.5%] top-0 bottom-[11%] rounded-b-full bg-[#F7F3E3]" />
                  <span class="absolute inset-x-[8%] top-0 bottom-[16%] rounded-b-full bg-[#E0383E]" />
                  <span class="absolute top-[24%] left-[23.7%] h-[9%] w-[3%] rounded-full bg-[#1B1B1D]" />
                  <span class="absolute top-[45%] left-[34.2%] h-[9%] w-[3%] rounded-full bg-[#1B1B1D]" />
                  <span class="absolute top-[52.5%] left-[48.5%] h-[9%] w-[3%] rounded-full bg-[#1B1B1D]" />
                  <span class="absolute top-[45%] left-[62.8%] h-[9%] w-[3%] rounded-full bg-[#1B1B1D]" />
                  <span class="absolute top-[24%] left-[73.3%] h-[9%] w-[3%] rounded-full bg-[#1B1B1D]" />
                  <span class="absolute top-[17%] left-[37.8%] h-[9%] w-[3%] rounded-full bg-[#1B1B1D]" />
                  <span class="absolute top-[25.5%] left-[48.5%] h-[9%] w-[3%] rounded-full bg-[#1B1B1D]" />
                  <span class="absolute top-[17%] left-[59.2%] h-[9%] w-[3%] rounded-full bg-[#1B1B1D]" />
                </span>
              </div>
            </div>
            <div class="grid gap-y-px px-1">
              <h4 class="truncate text-[13px] leading-[1.1] font-medium text-neutral-900 dark:text-white">
                <span class="[&:lang(tr)]:hidden">Watermelon</span>
                <span class="hidden [&:lang(tr)]:inline">Karpuz</span>
              </h4>
              <p class="truncate text-xs leading-[1.4] text-neutral-500 dark:text-neutral-400">
                <span class="[&:lang(tr)]:hidden">Not just a fruit</span>
                <span class="hidden [&:lang(tr)]:inline">Sadece bir meyve değil</span>
              </p>
            </div>
          </article>
        </GlassCarouselItem>
      </GlassCarouselSlides>
      <GlassCarouselControls class="justify-center">
        <GlassCarouselPlay />
        <GlassCarouselIndicators />
      </GlassCarouselControls>
    </GlassCarousel>
  </div>
</template>
