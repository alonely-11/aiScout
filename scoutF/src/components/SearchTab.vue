<script setup lang="ts">
import { ref, computed } from 'vue'
import { Search, User, Target, Zap, Eye, Clock } from 'lucide-vue-next'
import { cn } from '@/lib/utils'
import { hotspotsApi, type Keyword, type Hotspot } from '@/services/api'
import { sortHotspots } from '@/utils/sortHotspots'
import { relativeTime, formatDateTime } from '@/utils/relativeTime'
import { useToast } from '@/composables/useToast'
import FilterSortBar, { defaultFilterState, type FilterState } from './FilterSortBar.vue'
import {
  Flame, AlertTriangle, TrendingUp, Twitter, Globe, Activity,
  Shield, ShieldAlert, ThermometerSun,
} from 'lucide-vue-next'

defineProps<{
  keywords: Keyword[]
}>()

const { showToast } = useToast()

const searchQuery = ref('')
const isLoading = ref(false)
const searchResults = ref<Hotspot[]>([])
const searchFilters = ref<FilterState>({ ...defaultFilterState })

function calcHeatScore(h: Hotspot): number {
  const likes = h.likeCount ?? 0
  const retweets = h.retweetCount ?? 0
  const replies = h.replyCount ?? 0
  const comments = h.commentCount ?? 0
  const quotes = h.quoteCount ?? 0
  const views = h.viewCount ?? 0
  const raw = likes * 2 + retweets * 3 + replies * 1.5 + comments * 1.5 + quotes * 2 + views / 100
  if (raw <= 0) return 0
  return Math.min(100, Math.round(Math.log10(raw + 1) * 25))
}

function getHeatLevel(score: number): { label: string; color: string } {
  if (score >= 80) return { label: '爆', color: 'text-[#ff2d78]' }
  if (score >= 60) return { label: '热', color: 'text-[#ff6b35]' }
  if (score >= 40) return { label: '温', color: 'text-[#f0e000]' }
  if (score >= 20) return { label: '凉', color: 'text-[#00f0ff]' }
  return { label: '冷', color: 'text-[#555]' }
}

function getImportanceIcon(importance: string) {
  switch (importance) {
    case 'urgent': return AlertTriangle
    case 'high': return Flame
    case 'medium': return Zap
    default: return TrendingUp
  }
}

function getSourceIcon(source: string) {
  switch (source) {
    case 'twitter': return Twitter
    case 'bilibili': return Eye
    case 'weibo': return Activity
    case 'sogou': return Search
    case 'hackernews': return Zap
    default: return Globe
  }
}

function getSourceLabel(source: string) {
  const labels: Record<string, string> = {
    twitter: 'Twitter', bing: 'Bing', google: 'Google', sogou: '搜狗',
    bilibili: 'Bilibili', weibo: '微博热搜', hackernews: 'HackerNews', duckduckgo: 'DuckDuckGo',
  }
  return labels[source] ?? source
}

const filteredSearchResults = computed(() => {
  let results = [...searchResults.value]

  if (searchFilters.value.source) {
    results = results.filter(h => h.source === searchFilters.value.source)
  }
  if (searchFilters.value.importance) {
    results = results.filter(h => h.importance === searchFilters.value.importance)
  }
  if (searchFilters.value.isReal === 'true') {
    results = results.filter(h => h.isReal)
  } else if (searchFilters.value.isReal === 'false') {
    results = results.filter(h => !h.isReal)
  }
  if (searchFilters.value.keywordId) {
    results = results.filter(h => h.keyword?.id === searchFilters.value.keywordId)
  }
  if (searchFilters.value.timeRange) {
    const now = new Date()
    let dateFrom: Date | null = null
    switch (searchFilters.value.timeRange) {
      case '1h': dateFrom = new Date(now.getTime() - 60 * 60 * 1000); break
      case 'today': dateFrom = new Date(now); dateFrom.setHours(0, 0, 0, 0); break
      case '7d': dateFrom = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000); break
      case '30d': dateFrom = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000); break
    }
    if (dateFrom) {
      results = results.filter(h => new Date(h.createdAt) >= dateFrom!)
    }
  }

  results = sortHotspots(results, searchFilters.value.sortBy || 'createdAt', (searchFilters.value.sortOrder || 'desc') as 'asc' | 'desc')
  return results
})

async function handleSearch(e: Event) {
  e.preventDefault()
  if (!searchQuery.value.trim()) return

  isLoading.value = true
  try {
    const result = await hotspotsApi.search(searchQuery.value)
    searchResults.value = result.results
    showToast(`找到 ${result.results.length} 条结果`, 'success')
  } catch {
    showToast('搜索失败', 'error')
  } finally {
    isLoading.value = false
  }
}
</script>

<template>
  <div class="space-y-6">
    <!-- Search Form -->
    <form @submit="handleSearch" class="p-5 cyber-cut bg-[#111] border border-[#00f0ff]/10">
      <div class="flex gap-3">
        <div class="flex-1 relative">
          <Search class="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-[#00f0ff]/30" />
          <input
            v-model="searchQuery"
            type="text"
            placeholder="搜索热点内容..."
            class="w-full pl-12 pr-4 py-3 cyber-cut-sm bg-white/[0.03] border border-[#00f0ff]/10 text-white placeholder-[#333] focus:outline-none focus:border-[#00f0ff]/40 focus:ring-1 focus:ring-[#00f0ff]/20 transition-all"
            style="font-family: var(--font-body);"
          />
        </div>
        <button
          type="submit"
          :disabled="isLoading"
          class="px-6 py-3 cyber-cut-sm bg-gradient-to-r from-[#ff2d78] to-[#b829f0] text-white font-medium flex items-center gap-2 neon-glow-pink disabled:opacity-40 cursor-pointer hover:brightness-125 active:scale-[0.98] transition-all"
          style="font-family: var(--font-display); letter-spacing: 0.1em;"
        >
          <div v-if="isLoading" class="w-4 h-4 border-2 border-white/30 border-t-white animate-spin" style="clip-path: polygon(50% 0%, 100% 50%, 50% 100%, 0% 50%);" />
          <Search v-else class="w-4 h-4" />
          搜索
        </button>
      </div>
    </form>

    <!-- Search Filter & Sort Bar -->
    <FilterSortBar
      :filters="searchFilters"
      :keywords="keywords"
      @update:filters="searchFilters = $event"
    />

    <!-- Search Results -->
    <div class="space-y-3">
      <div v-if="filteredSearchResults.length === 0 && searchResults.length > 0" class="text-center py-12 cyber-cut border border-dashed border-[#00f0ff]/10 bg-[#111]/30">
        <p class="text-[#555]" style="font-family: var(--font-body);">当前筛选条件下无结果</p>
        <p class="text-sm text-[#333] mt-1" style="font-family: var(--font-body);">// 尝试调整筛选条件</p>
      </div>

      <TransitionGroup name="list">
        <div
          v-for="hotspot in filteredSearchResults"
          :key="hotspot.id"
          class="group p-5 cyber-cut bg-[#111] border border-[#00f0ff]/[0.06] hover:border-[#00f0ff]/20 transition-all relative"
        >
          <div class="absolute top-0 left-0 w-3 h-3 border-t border-l border-[#00f0ff]/20 pointer-events-none" />
          <div class="absolute bottom-0 right-0 w-3 h-3 border-b border-r border-[#ff2d78]/20 pointer-events-none" />

          <div class="flex items-start justify-between gap-4">
            <div class="flex-1 min-w-0">
              <div class="flex flex-wrap items-center gap-2 mb-3">
                <span :class="cn(
                  'px-2.5 py-1 text-[10px] font-semibold uppercase flex items-center cyber-cut-sm',
                  hotspot.importance === 'urgent' && 'bg-[#ff2d78]/15 text-[#ff2d78] border border-[#ff2d78]/20',
                  hotspot.importance === 'high' && 'bg-[#ff6b35]/15 text-[#ff6b35] border border-[#ff6b35]/20',
                  hotspot.importance === 'medium' && 'bg-[#f0e000]/15 text-[#f0e000] border border-[#f0e000]/20',
                  hotspot.importance === 'low' && 'bg-[#39ff14]/15 text-[#39ff14] border border-[#39ff14]/20'
                )">
                  <component :is="getImportanceIcon(hotspot.importance)" class="w-4 h-4" />
                  <span class="ml-1">{{ hotspot.importance }}</span>
                </span>
                <span class="flex items-center gap-1 text-xs text-[#666]">
                  <component :is="getSourceIcon(hotspot.source)" class="w-4 h-4" />
                  {{ getSourceLabel(hotspot.source) }}
                </span>
                <span
                  v-if="!hotspot.isReal"
                  class="flex items-center gap-1 text-[10px] px-2 py-0.5 cyber-cut-sm bg-[#ff2d78]/10 text-[#ff2d78] border border-[#ff2d78]/20"
                >
                  <ShieldAlert class="w-3 h-3" />
                  可疑
                </span>
                <span :class="cn('flex items-center gap-1 text-[10px] px-2 py-0.5 cyber-cut-sm bg-white/[0.03] border border-white/10 font-medium', getHeatLevel(calcHeatScore(hotspot)).color)">
                  <ThermometerSun class="w-3 h-3" />
                  {{ getHeatLevel(calcHeatScore(hotspot)).label }} {{ calcHeatScore(hotspot) }}
                </span>
              </div>
              <h3 class="font-medium text-white mb-2 group-hover:text-[#00f0ff] transition-colors" style="font-family: var(--font-body);">{{ hotspot.title }}</h3>
              <div v-if="hotspot.summary" class="mb-2">
                <span class="text-[10px] text-[#00f0ff]/60 font-medium mr-1.5 tracking-wider" style="font-family: var(--font-display);">AI 摘要</span>
                <span class="text-sm text-[#888]">{{ hotspot.summary }}</span>
              </div>
              <div v-if="hotspot.authorName" class="flex items-center gap-2 mb-2">
                <User class="w-4 h-4 text-[#555]" />
                <span class="text-xs text-[#aaa]">{{ hotspot.authorName }}</span>
                <span
                  v-if="hotspot.authorVerified"
                  class="text-[10px] px-1.5 py-0.5 cyber-cut-sm bg-[#00f0ff]/10 text-[#00f0ff]"
                >✓ 认证</span>
              </div>
              <div class="flex flex-wrap items-center gap-3 text-xs text-[#666]">
                <span class="flex items-center gap-1">
                  <Target class="w-3.5 h-3.5" />
                  相关性 {{ hotspot.relevance }}%
                </span>
                <span v-if="hotspot.likeCount != null && hotspot.likeCount > 0" class="flex items-center gap-1" title="点赞">
                  <Zap class="w-3.5 h-3.5" />
                  {{ hotspot.likeCount.toLocaleString() }}
                </span>
                <span v-if="hotspot.viewCount != null && hotspot.viewCount > 0" class="flex items-center gap-1" title="浏览量">
                  <Eye class="w-3.5 h-3.5" />
                  {{ hotspot.viewCount.toLocaleString() }}
                </span>
              </div>
              <div v-if="hotspot.publishedAt" class="flex items-center gap-1 text-[11px] text-[#444] mt-1" :title="`发布于 ${formatDateTime(hotspot.publishedAt)}`">
                <Clock class="w-3 h-3" />
                发布 {{ relativeTime(hotspot.publishedAt) }}
              </div>
            </div>
            <a
              :href="hotspot.url"
              target="_blank"
              rel="noopener noreferrer"
              class="shrink-0 px-4 py-2 cyber-cut-sm bg-[#00f0ff]/10 hover:bg-[#00f0ff]/20 text-[#00f0ff] text-sm font-medium transition-all border border-[#00f0ff]/20 hover:border-[#00f0ff]/40"
            >
              查看
            </a>
          </div>
        </div>
      </TransitionGroup>
    </div>
  </div>
</template>
