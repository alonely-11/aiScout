<script setup lang="ts">
import { ref, computed, watch } from 'vue'
import {
  Flame, Activity, Clock, AlertTriangle, Target, Search,
  ChevronLeft, ChevronRight, ChevronsUpDown
} from 'lucide-vue-next'
import { cn } from '@/lib/utils'
import type { Keyword, Hotspot, Stats } from '@/services/api'
import FilterSortBar, { defaultFilterState, type FilterState } from './FilterSortBar.vue'
import HotspotCard from './HotspotCard.vue'
import Meteors from './ui/Meteors.vue'

const props = defineProps<{
  keywords: Keyword[]
  hotspots: Hotspot[]
  stats: Stats | null
  isLoading: boolean
  totalPages: number
}>()

const emit = defineEmits<{
  'update:filters': [value: FilterState]
  'update:page': [value: number]
}>()

const dashboardFilters = ref<FilterState>({ ...defaultFilterState })
const currentPage = ref(1)
const expandedReasons = ref<Set<string>>(new Set())
const expandedContents = ref<Set<string>>(new Set())
const allReasonsExpanded = ref(false)

watch(dashboardFilters, (newFilters) => {
  currentPage.value = 1
  emit('update:filters', newFilters)
}, { deep: true })

watch(currentPage, (page) => {
  emit('update:page', page)
})

function toggleReason(id: string) {
  const next = new Set(expandedReasons.value)
  if (next.has(id)) next.delete(id)
  else next.add(id)
  expandedReasons.value = next
}

function toggleContent(id: string) {
  const next = new Set(expandedContents.value)
  if (next.has(id)) next.delete(id)
  else next.add(id)
  expandedContents.value = next
}

function toggleAllReasons() {
  if (allReasonsExpanded.value) {
    expandedReasons.value = new Set()
  } else {
    expandedReasons.value = new Set(props.hotspots.filter(h => h.relevanceReason).map(h => h.id))
  }
  allReasonsExpanded.value = !allReasonsExpanded.value
}

const activeKeywordCount = computed(() => props.keywords.filter(k => k.isActive).length)
const hasReasons = computed(() => props.hotspots.some(h => h.relevanceReason))

function goToPage(page: number) {
  currentPage.value = Math.max(1, Math.min(props.totalPages, page))
}
</script>

<template>
  <div class="space-y-8">
    <!-- Hero Stats -->
    <div v-if="stats" class="grid grid-cols-2 lg:grid-cols-4 gap-4">
      <!-- Total -->
      <div class="relative group p-5 cyber-cut bg-[#111] border border-[#00f0ff]/10 overflow-hidden hover:border-[#00f0ff]/30 transition-colors">
        <div class="absolute inset-0 bg-gradient-to-br from-[#00f0ff]/[0.05] to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
        <div class="relative">
          <div class="flex items-center gap-2 text-[#00f0ff] text-xs mb-2 tracking-wider" style="font-family: var(--font-display);">
            <Activity class="w-4 h-4" />
            总热点
          </div>
          <p class="text-3xl font-bold text-white neon-text-cyan" style="font-family: var(--font-display);">{{ stats.total }}</p>
        </div>
      </div>

      <!-- Today -->
      <div class="relative group p-5 cyber-cut bg-[#111] border border-[#b829f0]/10 overflow-hidden hover:border-[#b829f0]/30 transition-colors">
        <div class="absolute inset-0 bg-gradient-to-br from-[#b829f0]/[0.05] to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
        <div class="relative">
          <div class="flex items-center gap-2 text-[#b829f0] text-xs mb-2 tracking-wider" style="font-family: var(--font-display);">
            <Clock class="w-4 h-4" />
            今日新增
          </div>
          <p class="text-3xl font-bold text-[#b829f0] neon-text-purple" style="font-family: var(--font-display);">{{ stats.today }}</p>
        </div>
      </div>

      <!-- Urgent -->
      <div class="relative group p-5 cyber-cut bg-[#111] border border-[#ff2d78]/10 overflow-hidden hover:border-[#ff2d78]/30 transition-colors">
        <Meteors :number="8" />
        <div class="relative">
          <div class="flex items-center gap-2 text-[#ff2d78] text-xs mb-2 tracking-wider" style="font-family: var(--font-display);">
            <AlertTriangle class="w-4 h-4" />
            紧急热点
          </div>
          <p class="text-3xl font-bold text-[#ff2d78] neon-text-pink" style="font-family: var(--font-display);">{{ stats.urgent }}</p>
        </div>
      </div>

      <!-- Keywords -->
      <div class="relative group p-5 cyber-cut bg-[#111] border border-[#39ff14]/10 overflow-hidden hover:border-[#39ff14]/30 transition-colors">
        <div class="absolute inset-0 bg-gradient-to-br from-[#39ff14]/[0.05] to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
        <div class="relative">
          <div class="flex items-center gap-2 text-[#39ff14] text-xs mb-2 tracking-wider" style="font-family: var(--font-display);">
            <Target class="w-4 h-4" />
            监控词
          </div>
          <p class="text-3xl font-bold text-[#39ff14]" style="font-family: var(--font-display); text-shadow: 0 0 7px #39ff14, 0 0 20px rgba(57,255,20,0.4);">{{ activeKeywordCount }}</p>
        </div>
      </div>
    </div>

    <!-- Hotspots Feed -->
    <div>
      <div class="flex items-center justify-between mb-4">
        <h2 class="text-lg font-bold text-white flex items-center gap-2 tracking-wider" style="font-family: var(--font-display);">
          <Flame class="w-5 h-5 text-[#ff2d78]" />
          <span class="glitch-text" data-text="实时热点流">实时热点流</span>
        </h2>
        <span class="text-xs text-[#555] tracking-wider" style="font-family: var(--font-body);">// 每 30 分钟自动更新</span>
      </div>

      <!-- Filter & Sort Bar -->
      <div class="mb-5">
        <FilterSortBar
          :filters="dashboardFilters"
          :keywords="keywords"
          @update:filters="dashboardFilters = $event"
        />
      </div>

      <!-- Loading -->
      <div v-if="isLoading" class="flex flex-col items-center justify-center py-16 gap-4">
        <div class="w-10 h-10 border-2 border-[#00f0ff]/20 border-t-[#00f0ff] animate-spin" style="clip-path: polygon(50% 0%, 100% 50%, 50% 100%, 0% 50%);" />
        <span class="text-xs text-[#00f0ff] tracking-[0.3em] animate-pulse" style="font-family: var(--font-body);">LOADING...</span>
      </div>

      <!-- Empty State -->
      <div v-else-if="hotspots.length === 0" class="text-center py-16 cyber-cut border border-dashed border-[#00f0ff]/15 bg-[#111]/50">
        <div class="w-16 h-16 mx-auto mb-4 flex items-center justify-center border border-[#00f0ff]/20" style="clip-path: polygon(50% 0%, 100% 50%, 50% 100%, 0% 50%);">
          <Search class="w-8 h-8 text-[#00f0ff]/40" />
        </div>
        <p class="text-[#555]" style="font-family: var(--font-body);">尚未发现热点</p>
        <p class="text-sm text-[#333] mt-1" style="font-family: var(--font-body);">// 添加监控关键词开始追踪</p>
      </div>

      <!-- Hotspot List -->
      <div v-else class="space-y-3">
        <div v-if="hasReasons" class="flex justify-end">
          <button
            @click="toggleAllReasons"
            class="flex items-center gap-1.5 text-xs text-[#555] hover:text-[#00f0ff] transition-colors px-3 py-1.5 cyber-cut-sm hover:bg-white/[0.03] cursor-pointer"
          >
            <ChevronsUpDown class="w-3.5 h-3.5" />
            {{ allReasonsExpanded ? '折叠所有理由' : '展开所有理由' }}
          </button>
        </div>

        <TransitionGroup name="list">
          <HotspotCard
            v-for="hotspot in hotspots"
            :key="hotspot.id"
            :hotspot="hotspot"
            :expanded-reason="expandedReasons.has(hotspot.id)"
            :expanded-content="expandedContents.has(hotspot.id)"
            @toggle-reason="toggleReason(hotspot.id)"
            @toggle-content="toggleContent(hotspot.id)"
          />
        </TransitionGroup>
      </div>

      <!-- Pagination -->
      <div v-if="totalPages > 1 && !isLoading" class="flex items-center justify-center gap-3 mt-6">
        <button
          @click="goToPage(currentPage - 1)"
          :disabled="currentPage <= 1"
          class="p-2 cyber-cut-sm bg-[#111] border border-[#00f0ff]/10 text-[#555] hover:text-[#00f0ff] hover:border-[#00f0ff]/30 transition-all disabled:opacity-20 disabled:cursor-not-allowed cursor-pointer"
        >
          <ChevronLeft class="w-4 h-4" />
        </button>
        <div class="flex items-center gap-1.5">
          <template v-for="i in Math.min(totalPages, 7)" :key="i">
            <button
              @click="goToPage(
                totalPages <= 7 ? i :
                currentPage <= 4 ? i :
                currentPage >= totalPages - 3 ? totalPages - 6 + i :
                currentPage - 3 + i
              )"
              :class="cn(
                'w-8 h-8 text-xs font-medium transition-all cursor-pointer cyber-cut-sm',
                (totalPages <= 7 ? i : currentPage <= 4 ? i : currentPage >= totalPages - 3 ? totalPages - 6 + i : currentPage - 3 + i) === currentPage
                  ? 'bg-[#00f0ff]/15 text-[#00f0ff] border border-[#00f0ff]/30 neon-glow-cyan'
                  : 'text-[#555] hover:text-[#00f0ff] hover:bg-white/[0.03] border border-transparent'
              )"
              style="font-family: var(--font-display);"
            >
              {{ totalPages <= 7 ? i : currentPage <= 4 ? i : currentPage >= totalPages - 3 ? totalPages - 6 + i : currentPage - 3 + i }}
            </button>
          </template>
        </div>
        <button
          @click="goToPage(currentPage + 1)"
          :disabled="currentPage >= totalPages"
          class="p-2 cyber-cut-sm bg-[#111] border border-[#00f0ff]/10 text-[#555] hover:text-[#00f0ff] hover:border-[#00f0ff]/30 transition-all disabled:opacity-20 disabled:cursor-not-allowed cursor-pointer"
        >
          <ChevronRight class="w-4 h-4" />
        </button>
        <span class="text-xs text-[#333] ml-2" style="font-family: var(--font-body);">
          共 {{ stats?.total ?? 0 }} 条
        </span>
      </div>
    </div>
  </div>
</template>
