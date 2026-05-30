<script setup lang="ts">
import { Activity, Target, Search } from 'lucide-vue-next'
import { cn } from '@/lib/utils'

const props = defineProps<{
  activeTab: 'dashboard' | 'keywords' | 'search'
}>()

const emit = defineEmits<{
  'update:activeTab': [value: 'dashboard' | 'keywords' | 'search']
}>()

const tabs = [
  { key: 'dashboard' as const, label: '热点雷达', icon: Activity },
  { key: 'keywords' as const, label: '监控词', icon: Target },
  { key: 'search' as const, label: '搜索', icon: Search },
]
</script>

<template>
  <div class="flex gap-2 mb-8">
    <button
      v-for="tab in tabs"
      :key="tab.key"
      @click="emit('update:activeTab', tab.key)"
      :class="cn(
        'px-5 py-2.5 text-sm font-medium flex items-center gap-2 transition-all cursor-pointer cyber-cut-sm',
        activeTab === tab.key
          ? 'bg-[#00f0ff]/10 text-[#00f0ff] border border-[#00f0ff]/30 neon-glow-cyan'
          : 'text-[#555] hover:text-[#00f0ff] hover:bg-white/[0.03] border border-transparent'
      )"
    >
      <component :is="tab.icon" class="w-4 h-4" />
      <span style="font-family: var(--font-display); letter-spacing: 0.1em;">{{ tab.label }}</span>
    </button>
  </div>
</template>
