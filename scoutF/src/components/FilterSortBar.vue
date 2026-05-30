<script lang="ts">
export interface FilterState {
  source: string
  importance: string
  keywordId: string
  timeRange: string
  isReal: string
  sortBy: string
  sortOrder: string
}

export const defaultFilterState: FilterState = {
  source: '',
  importance: '',
  keywordId: '',
  timeRange: '',
  isReal: '',
  sortBy: 'createdAt',
  sortOrder: 'desc',
}
</script>

<script setup lang="ts">
import { ref, computed } from 'vue'
import {
  ArrowUpDown, Filter, X, Clock, Flame, TrendingUp, Target,
  ChevronDown, Check, RotateCcw
} from 'lucide-vue-next'
import { cn } from '@/lib/utils'
import type { Keyword } from '@/services/api'

const props = defineProps<{
  filters: FilterState
  keywords: Keyword[]
}>()

const emit = defineEmits<{
  'update:filters': [value: FilterState]
}>()

const showFilters = ref(false)

const SORT_OPTIONS = [
  { value: 'createdAt', label: '最新发现', icon: Clock },
  { value: 'publishedAt', label: '最新发布', icon: Clock },
  { value: 'importance', label: '重要程度', icon: Flame },
  { value: 'relevance', label: '相关性', icon: Target },
  { value: 'hot', label: '热度综合', icon: TrendingUp },
]

const SOURCE_OPTIONS = [
  { value: '', label: '全部来源' },
  { value: 'twitter', label: 'Twitter' },
  { value: 'bing', label: 'Bing' },
  { value: 'google', label: 'Google' },
  { value: 'sogou', label: '搜狗' },
  { value: 'bilibili', label: 'Bilibili' },
  { value: 'weibo', label: '微博热搜' },
  { value: 'hackernews', label: 'HackerNews' },
  { value: 'duckduckgo', label: 'DuckDuckGo' },
]

const IMPORTANCE_OPTIONS = [
  { value: '', label: '全部等级' },
  { value: 'urgent', label: '🔴 紧急', color: 'text-[#ff2d78]' },
  { value: 'high', label: '🟠 高', color: 'text-[#ff6b35]' },
  { value: 'medium', label: '🟡 中', color: 'text-[#f0e000]' },
  { value: 'low', label: '🟢 低', color: 'text-[#39ff14]' },
]

const TIME_RANGE_OPTIONS = [
  { value: '', label: '全部时间' },
  { value: '1h', label: '最近 1 小时' },
  { value: 'today', label: '今天' },
  { value: '7d', label: '最近 7 天' },
  { value: '30d', label: '最近 30 天' },
]

const REAL_OPTIONS = [
  { value: '', label: '全部' },
  { value: 'true', label: '✅ 真实' },
  { value: 'false', label: '⚠️ 疑似虚假' },
]

const keywordOptions = computed(() => [
  { value: '', label: '全部关键词' },
  ...props.keywords.filter(k => k.isActive).map(k => ({ value: k.id, label: k.text })),
])

const activeFilterCount = computed(() =>
  [props.filters.source, props.filters.importance, props.filters.keywordId, props.filters.timeRange, props.filters.isReal]
    .filter(v => v !== '').length
)

const hasNonDefaultSort = computed(() => props.filters.sortBy !== 'createdAt')

function update(key: keyof FilterState, value: string) {
  emit('update:filters', { ...props.filters, [key]: value })
}

function resetFilters() {
  emit('update:filters', { ...defaultFilterState })
}

const openDropdown = ref<string | null>(null)

function toggleDropdown(name: string) {
  openDropdown.value = openDropdown.value === name ? null : name
}

function selectOption(_name: string, key: keyof FilterState, value: string) {
  update(key, value)
  openDropdown.value = null
}
</script>

<template>
  <div class="space-y-3">
    <!-- Main Bar: Sort + Filter Toggle -->
    <div class="flex items-center gap-2 flex-wrap">
      <!-- Sort Selector -->
      <div class="flex items-center gap-1 bg-[#111] border border-[#00f0ff]/10 p-1 cyber-cut-sm">
        <ArrowUpDown class="w-3.5 h-3.5 text-[#00f0ff]/40 ml-2" />
        <button
          v-for="opt in SORT_OPTIONS"
          :key="opt.value"
          @click="update('sortBy', opt.value)"
          :class="cn(
            'flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium transition-all whitespace-nowrap cursor-pointer cyber-cut-sm',
            filters.sortBy === opt.value
              ? 'bg-[#00f0ff]/15 text-[#00f0ff] neon-glow-cyan'
              : 'text-[#555] hover:text-[#00f0ff]'
          )"
        >
          <component :is="opt.icon" class="w-3 h-3" />
          {{ opt.label }}
        </button>
      </div>

      <!-- Filter Toggle -->
      <button
        @click="showFilters = !showFilters"
        :class="cn(
          'flex items-center gap-1.5 px-3 py-2 text-xs font-medium transition-all cursor-pointer cyber-cut-sm',
          showFilters || activeFilterCount > 0
            ? 'bg-[#ff2d78]/15 text-[#ff2d78] border border-[#ff2d78]/30 neon-glow-pink'
            : 'bg-white/[0.03] text-[#888] border border-[#00f0ff]/10 hover:border-[#00f0ff]/20'
        )"
      >
        <Filter class="w-3.5 h-3.5" />
        筛选
        <span
          v-if="activeFilterCount > 0"
          class="w-4 h-4 bg-[#ff2d78] text-[10px] text-white flex items-center justify-center font-bold"
          style="clip-path: polygon(50% 0%, 100% 50%, 50% 100%, 0% 50%);"
        >
          {{ activeFilterCount }}
        </span>
      </button>

      <!-- Reset -->
      <button
        v-if="activeFilterCount > 0 || hasNonDefaultSort"
        @click="resetFilters"
        class="flex items-center gap-1 px-2.5 py-2 text-xs text-[#555] hover:text-[#ff2d78] transition-colors cursor-pointer"
      >
        <RotateCcw class="w-3 h-3" />
        重置
      </button>

      <!-- Active Filter Tags -->
      <template v-if="activeFilterCount > 0 && !showFilters">
        <span
          v-if="filters.source"
          class="inline-flex items-center gap-1 px-2 py-1 cyber-cut-sm bg-[#b829f0]/10 text-[#b829f0] text-[10px] font-medium border border-[#b829f0]/20"
        >
          {{ SOURCE_OPTIONS.find(o => o.value === filters.source)?.label ?? filters.source }}
          <button @click="update('source', '')" class="hover:text-white transition-colors cursor-pointer">
            <X class="w-2.5 h-2.5" />
          </button>
        </span>
        <span
          v-if="filters.importance"
          class="inline-flex items-center gap-1 px-2 py-1 cyber-cut-sm bg-[#ff2d78]/10 text-[#ff2d78] text-[10px] font-medium border border-[#ff2d78]/20"
        >
          {{ IMPORTANCE_OPTIONS.find(o => o.value === filters.importance)?.label ?? filters.importance }}
          <button @click="update('importance', '')" class="hover:text-white transition-colors cursor-pointer">
            <X class="w-2.5 h-2.5" />
          </button>
        </span>
        <span
          v-if="filters.keywordId"
          class="inline-flex items-center gap-1 px-2 py-1 cyber-cut-sm bg-[#00f0ff]/10 text-[#00f0ff] text-[10px] font-medium border border-[#00f0ff]/20"
        >
          {{ keywords.find(k => k.id === filters.keywordId)?.text ?? '关键词' }}
          <button @click="update('keywordId', '')" class="hover:text-white transition-colors cursor-pointer">
            <X class="w-2.5 h-2.5" />
          </button>
        </span>
        <span
          v-if="filters.timeRange"
          class="inline-flex items-center gap-1 px-2 py-1 cyber-cut-sm bg-[#f0e000]/10 text-[#f0e000] text-[10px] font-medium border border-[#f0e000]/20"
        >
          {{ TIME_RANGE_OPTIONS.find(o => o.value === filters.timeRange)?.label ?? filters.timeRange }}
          <button @click="update('timeRange', '')" class="hover:text-white transition-colors cursor-pointer">
            <X class="w-2.5 h-2.5" />
          </button>
        </span>
        <span
          v-if="filters.isReal"
          class="inline-flex items-center gap-1 px-2 py-1 cyber-cut-sm bg-[#39ff14]/10 text-[#39ff14] text-[10px] font-medium border border-[#39ff14]/20"
        >
          {{ REAL_OPTIONS.find(o => o.value === filters.isReal)?.label ?? '真实性' }}
          <button @click="update('isReal', '')" class="hover:text-white transition-colors cursor-pointer">
            <X class="w-2.5 h-2.5" />
          </button>
        </span>
      </template>
    </div>

    <!-- Expanded Filter Panel -->
    <Transition name="slide">
      <div
        v-if="showFilters"
        class="flex items-center gap-2 flex-wrap p-3 bg-[#111] border border-[#00f0ff]/10"
      >
        <div v-for="(dropdownDef, idx) in [
          { key: 'source', label: '来源', options: SOURCE_OPTIONS, filterKey: 'source' as const },
          { key: 'importance', label: '重要程度', options: IMPORTANCE_OPTIONS, filterKey: 'importance' as const },
          { key: 'keyword', label: '关键词', options: keywordOptions, filterKey: 'keywordId' as const },
          { key: 'timeRange', label: '时间', options: TIME_RANGE_OPTIONS, filterKey: 'timeRange' as const },
          { key: 'isReal', label: '真实性', options: REAL_OPTIONS, filterKey: 'isReal' as const },
        ]" :key="idx" class="relative">
          <button
            @click="toggleDropdown(dropdownDef.key)"
            :class="cn(
              'flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium transition-all whitespace-nowrap cursor-pointer cyber-cut-sm',
              filters[dropdownDef.filterKey]
                ? 'bg-[#00f0ff]/15 text-[#00f0ff] border border-[#00f0ff]/30'
                : 'bg-white/[0.03] text-[#888] border border-[#00f0ff]/10 hover:border-[#00f0ff]/20 hover:text-[#aaa]'
            )"
          >
            <span>{{ filters[dropdownDef.filterKey] ? dropdownDef.options.find(o => o.value === filters[dropdownDef.filterKey])?.label : dropdownDef.label }}</span>
            <ChevronDown :class="cn('w-3 h-3 transition-transform', openDropdown === dropdownDef.key && 'rotate-180')" />
          </button>
          <Transition name="fade">
            <div v-if="openDropdown === dropdownDef.key">
              <div class="fixed inset-0 z-40" @click="openDropdown = null" />
              <div class="absolute left-0 top-full mt-1 z-50 min-w-[160px] bg-[#111]/98 backdrop-blur-xl border border-[#00f0ff]/15 shadow-2xl">
                <button
                  v-for="option in dropdownDef.options"
                  :key="option.value"
                  @click="selectOption(dropdownDef.key, dropdownDef.filterKey, option.value)"
                  :class="cn(
                    'w-full flex items-center gap-2 px-3 py-2 text-xs transition-colors text-left cursor-pointer',
                    filters[dropdownDef.filterKey] === option.value
                      ? 'bg-[#00f0ff]/10 text-[#00f0ff]'
                      : 'text-[#888] hover:bg-white/[0.03] hover:text-white'
                  )"
                >
                  <Check v-if="filters[dropdownDef.filterKey] === option.value" class="w-3 h-3 shrink-0" />
                  <span :class="option.color || ''">{{ option.label }}</span>
                </button>
              </div>
            </div>
          </Transition>
        </div>
      </div>
    </Transition>
  </div>
</template>
