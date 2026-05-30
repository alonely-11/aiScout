<script setup lang="ts">
import {
  Flame, AlertTriangle, Zap, TrendingUp, Twitter, Globe, Eye, Activity, Clock, Target,
  ExternalLink, ChevronDown, ChevronUp, MessageCircle, Repeat2, Quote, User, Shield, ShieldAlert,
  ThermometerSun, FileText, Search
} from 'lucide-vue-next'
import { cn } from '@/lib/utils'
import { relativeTime, formatDateTime } from '@/utils/relativeTime'
import type { Hotspot } from '@/services/api'

const props = defineProps<{
  hotspot: Hotspot
  expandedReason?: boolean
  expandedContent?: boolean
}>()

const emit = defineEmits<{
  toggleReason: []
  toggleContent: []
}>()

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
    twitter: 'Twitter',
    bing: 'Bing',
    google: 'Google',
    sogou: '搜狗',
    bilibili: 'Bilibili',
    weibo: '微博热搜',
    hackernews: 'HackerNews',
    duckduckgo: 'DuckDuckGo',
  }
  return labels[source] ?? source
}

const heatScore = calcHeatScore(props.hotspot)
const heat = getHeatLevel(heatScore)
</script>

<template>
  <div class="group p-5 cyber-cut bg-[#111] border border-[#00f0ff]/[0.06] hover:border-[#00f0ff]/20 transition-all relative">
    <!-- Corner decorations -->
    <div class="absolute top-0 left-0 w-3 h-3 border-t border-l border-[#00f0ff]/30 pointer-events-none" />
    <div class="absolute bottom-0 right-0 w-3 h-3 border-b border-r border-[#ff2d78]/30 pointer-events-none" />

    <div class="flex items-start justify-between gap-4">
      <div class="flex-1 min-w-0">
        <!-- Row 1: Meta badges -->
        <div class="flex flex-wrap items-center gap-2 mb-3">
          <span :class="cn(
            'px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider flex items-center cyber-cut-sm',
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
            v-if="hotspot.keyword"
            class="text-[10px] px-2 py-0.5 cyber-cut-sm bg-[#b829f0]/10 text-[#b829f0] border border-[#b829f0]/20"
          >
            {{ hotspot.keyword.text }}
          </span>
          <span
            v-if="!hotspot.isReal"
            class="flex items-center gap-1 text-[10px] px-2 py-0.5 cyber-cut-sm bg-[#ff2d78]/10 text-[#ff2d78] border border-[#ff2d78]/20"
          >
            <ShieldAlert class="w-3 h-3" />
            可疑
          </span>
          <span
            v-if="hotspot.isReal && hotspot.relevance >= 80"
            class="flex items-center gap-1 text-[10px] px-2 py-0.5 cyber-cut-sm bg-[#39ff14]/10 text-[#39ff14] border border-[#39ff14]/20"
          >
            <Shield class="w-3 h-3" />
            可信
          </span>
          <span
            v-if="hotspot.keywordMentioned === true"
            class="flex items-center gap-1 text-[10px] px-2 py-0.5 cyber-cut-sm bg-[#b829f0]/10 text-[#b829f0] border border-[#b829f0]/20"
          >
            <Target class="w-3 h-3" />
            直接提及
          </span>
          <span
            v-if="hotspot.keywordMentioned === false"
            class="flex items-center gap-1 text-[10px] px-2 py-0.5 cyber-cut-sm bg-[#f0e000]/10 text-[#f0e000] border border-[#f0e000]/20"
          >
            <Target class="w-3 h-3" />
            间接相关
          </span>
          <span :class="cn('flex items-center gap-1 text-[10px] px-2 py-0.5 cyber-cut-sm bg-white/[0.03] border border-white/10 font-medium', heat.color)">
            <ThermometerSun class="w-3 h-3" />
            {{ heat.label }} {{ heatScore }}
          </span>
        </div>

        <!-- Title -->
        <h3 class="font-medium text-white mb-2 line-clamp-2 group-hover:text-[#00f0ff] transition-colors" style="font-family: var(--font-body);">
          {{ hotspot.title }}
        </h3>

        <!-- AI Summary -->
        <div v-if="hotspot.summary" class="mb-3">
          <span class="text-[10px] text-[#00f0ff]/60 font-medium mr-1.5 tracking-wider" style="font-family: var(--font-display);">AI 摘要</span>
          <span class="text-sm text-[#888]">{{ hotspot.summary }}</span>
        </div>

        <!-- 作者信息 -->
        <div v-if="hotspot.authorName" class="flex items-center gap-2 mb-3">
          <img
            v-if="hotspot.authorAvatar"
            :src="hotspot.authorAvatar"
            alt=""
            class="w-5 h-5 object-cover border border-[#00f0ff]/20"
            style="clip-path: polygon(10% 0%, 100% 0%, 90% 100%, 0% 100%);"
          />
          <User v-else class="w-4 h-4 text-[#555]" />
          <span class="text-xs text-[#aaa]">
            {{ hotspot.authorName }}
            <span v-if="hotspot.authorUsername" class="text-[#555] ml-1">@{{ hotspot.authorUsername }}</span>
          </span>
          <span
            v-if="hotspot.authorVerified"
            class="text-[10px] px-1.5 py-0.5 cyber-cut-sm bg-[#00f0ff]/10 text-[#00f0ff]"
          >✓ 认证</span>
          <span
            v-if="hotspot.authorFollowers != null && hotspot.authorFollowers > 0"
            class="text-[10px] text-[#555]"
          >{{ hotspot.authorFollowers.toLocaleString() }} 粉丝</span>
        </div>

        <!-- 互动数据 -->
        <div class="flex flex-wrap items-center gap-3 text-xs text-[#666] mb-2">
          <span class="flex items-center gap-1">
            <Target class="w-3.5 h-3.5" />
            相关性 {{ hotspot.relevance }}%
          </span>
          <span v-if="hotspot.likeCount != null && hotspot.likeCount > 0" class="flex items-center gap-1" title="点赞">
            <Zap class="w-3.5 h-3.5" />
            {{ hotspot.likeCount.toLocaleString() }}
          </span>
          <span v-if="hotspot.retweetCount != null && hotspot.retweetCount > 0" class="flex items-center gap-1" title="转发">
            <Repeat2 class="w-3.5 h-3.5" />
            {{ hotspot.retweetCount.toLocaleString() }}
          </span>
          <span v-if="hotspot.replyCount != null && hotspot.replyCount > 0" class="flex items-center gap-1" title="回复">
            <MessageCircle class="w-3.5 h-3.5" />
            {{ hotspot.replyCount.toLocaleString() }}
          </span>
          <span v-if="hotspot.commentCount != null && hotspot.commentCount > 0" class="flex items-center gap-1" title="评论">
            <MessageCircle class="w-3.5 h-3.5" />
            {{ hotspot.commentCount.toLocaleString() }}
          </span>
          <span v-if="hotspot.quoteCount != null && hotspot.quoteCount > 0" class="flex items-center gap-1" title="引用">
            <Quote class="w-3.5 h-3.5" />
            {{ hotspot.quoteCount.toLocaleString() }}
          </span>
          <span v-if="hotspot.viewCount != null && hotspot.viewCount > 0" class="flex items-center gap-1" title="浏览量">
            <Eye class="w-3.5 h-3.5" />
            {{ hotspot.viewCount.toLocaleString() }}
          </span>
          <span v-if="hotspot.danmakuCount != null && hotspot.danmakuCount > 0" class="flex items-center gap-1" title="弹幕">
            💬 {{ hotspot.danmakuCount.toLocaleString() }}
          </span>
        </div>

        <!-- 时间信息 -->
        <div class="flex flex-wrap items-center gap-3 text-[11px] text-[#444]">
          <span
            v-if="hotspot.publishedAt"
            class="flex items-center gap-1"
            :title="`发布于 ${formatDateTime(hotspot.publishedAt)}`"
          >
            <Clock class="w-3 h-3" />
            发布 {{ relativeTime(hotspot.publishedAt) }}
          </span>
          <span class="flex items-center gap-1" :title="`抓取于 ${formatDateTime(hotspot.createdAt)}`">
            <Activity class="w-3 h-3" />
            抓取 {{ relativeTime(hotspot.createdAt) }}
          </span>
        </div>

        <!-- AI 相关性理由 - 可折叠 -->
        <div v-if="hotspot.relevanceReason" class="mt-2">
          <button
            @click="emit('toggleReason')"
            class="flex items-center gap-1 text-[11px] text-[#00f0ff]/60 hover:text-[#00f0ff] transition-colors cursor-pointer"
          >
            <ChevronUp v-if="expandedReason" class="w-3 h-3" />
            <ChevronDown v-else class="w-3 h-3" />
            AI 分析理由
          </button>
          <Transition name="slide">
            <p
              v-if="expandedReason"
              class="text-xs text-[#666] mt-1 pl-4 border-l-2 border-[#00f0ff]/15 overflow-hidden"
            >
              {{ hotspot.relevanceReason }}
            </p>
          </Transition>
        </div>

        <!-- 原始内容 - 可折叠 -->
        <div v-if="hotspot.content && hotspot.content !== hotspot.summary" class="mt-2">
          <button
            @click="emit('toggleContent')"
            class="flex items-center gap-1 text-[11px] text-[#555] hover:text-[#00f0ff] transition-colors cursor-pointer"
          >
            <ChevronUp v-if="expandedContent" class="w-3 h-3" />
            <ChevronDown v-else class="w-3 h-3" />
            <FileText class="w-3 h-3" />
            原始内容
          </button>
          <Transition name="slide">
            <p
              v-if="expandedContent"
              class="text-xs text-[#666] mt-1 pl-4 border-l-2 border-[#ff2d78]/15 whitespace-pre-wrap break-words max-h-40 overflow-y-auto overflow-hidden"
            >
              {{ hotspot.content }}
            </p>
          </Transition>
        </div>
      </div>

      <!-- Link -->
      <a
        :href="hotspot.url"
        target="_blank"
        rel="noopener noreferrer"
        @click.stop
        class="p-2.5 cyber-cut-sm bg-white/[0.03] hover:bg-[#00f0ff]/10 text-[#555] hover:text-[#00f0ff] transition-all opacity-0 group-hover:opacity-100 border border-transparent hover:border-[#00f0ff]/20"
      >
        <ExternalLink class="w-4 h-4" />
      </a>
    </div>
  </div>
</template>
