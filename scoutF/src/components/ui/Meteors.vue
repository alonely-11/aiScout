<script setup lang="ts">
import { computed } from 'vue'

const props = withDefaults(defineProps<{
  number?: number
  className?: string
}>(), {
  number: 15,
})

const chars = '01アイウエオカキクケコサシスセソタチツテトナニヌネノ'

const particles = computed(() =>
  Array.from({ length: props.number }, (_, i) => ({
    id: `p-${i}`,
    char: chars[Math.floor(Math.random() * chars.length)],
    left: `${Math.random() * 100}%`,
    delay: `${Math.random() * 8}s`,
    duration: `${Math.random() * 6 + 4}s`,
    opacity: Math.random() * 0.5 + 0.1,
    fontSize: `${Math.floor(Math.random() * 8 + 8)}px`,
  }))
)
</script>

<template>
  <div :class="['absolute inset-0 overflow-hidden pointer-events-none', className]">
    <span
      v-for="p in particles"
      :key="p.id"
      class="absolute top-0 text-[#00f0ff] animate-data-stream"
      :style="{
        left: p.left,
        animationDelay: p.delay,
        animationDuration: p.duration,
        opacity: p.opacity,
        fontSize: p.fontSize,
        fontFamily: 'var(--font-body)',
      }"
    >
      {{ p.char }}
    </span>
  </div>
</template>
