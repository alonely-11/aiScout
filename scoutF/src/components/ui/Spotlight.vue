<script setup lang="ts">
defineProps<{
  className?: string
}>()
</script>

<template>
  <div
    :class="[
      'pointer-events-none absolute z-[1] opacity-0 animate-spotlight',
      className,
    ]"
    style="width: 800px; height: 800px; border-radius: 50%; background: radial-gradient(circle, rgba(255,45,120,0.15) 0%, rgba(184,41,240,0.08) 40%, transparent 70%); filter: blur(80px);"
  />
</template>
