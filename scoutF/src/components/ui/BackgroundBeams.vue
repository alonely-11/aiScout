<script setup lang="ts">
defineProps<{
  className?: string
}>()
</script>

<template>
  <div :class="['absolute inset-0 overflow-hidden pointer-events-none', className]">
    <!-- Cyber grid -->
    <svg class="absolute inset-0 h-full w-full opacity-30" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <pattern id="cyber-grid" width="60" height="60" patternUnits="userSpaceOnUse">
          <path d="M 60 0 L 0 0 0 60" fill="none" stroke="rgba(0,240,255,0.07)" stroke-width="0.5" />
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill="url(#cyber-grid)" />
    </svg>
    <!-- Horizontal scanlines -->
    <div class="absolute inset-0 opacity-40" style="background: repeating-linear-gradient(0deg, transparent, transparent 2px, rgba(0,240,255,0.012) 2px, rgba(0,240,255,0.012) 4px);" />
    <!-- Neon gradient glow -->
    <div class="absolute top-0 left-1/4 w-[800px] h-[400px] bg-gradient-to-b from-[#ff2d78]/[0.04] to-transparent blur-3xl" />
    <div class="absolute bottom-0 right-1/4 w-[600px] h-[300px] bg-gradient-to-t from-[#00f0ff]/[0.04] to-transparent blur-3xl" />
  </div>
</template>
