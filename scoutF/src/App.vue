<script setup lang="ts">
import { ref, watch, onMounted } from 'vue'
import {
  keywordsApi, hotspotsApi, notificationsApi, triggerHotspotCheck,
  type Keyword, type Hotspot, type Stats, type Notification
} from '@/services/api'
import { subscribeToKeywords } from '@/services/socket'
import type { HotspotEvent, NotificationEvent } from '@/services/socket'
import { useToast } from '@/composables/useToast'
import { useSocket } from '@/composables/useSocket'
import { cn } from '@/lib/utils'

import BackgroundBeams from '@/components/ui/BackgroundBeams.vue'
import Spotlight from '@/components/ui/Spotlight.vue'
import Toast from '@/components/Toast.vue'
import AppHeader from '@/components/AppHeader.vue'
import TabNav from '@/components/TabNav.vue'
import DashboardTab from '@/components/DashboardTab.vue'
import KeywordsTab from '@/components/KeywordsTab.vue'
import SearchTab from '@/components/SearchTab.vue'
import type { FilterState } from '@/components/FilterSortBar.vue'

const { showToast } = useToast()

// ===== State =====
const keywords = ref<Keyword[]>([])
const hotspots = ref<Hotspot[]>([])
const stats = ref<Stats | null>(null)
const notifications = ref<Notification[]>([])
const unreadCount = ref(0)

const isLoading = ref(false)
const isChecking = ref(false)
const activeTab = ref<'dashboard' | 'keywords' | 'search'>('dashboard')
const totalPages = ref(1)

// Dashboard filter/page state
const dashboardFilters = ref<FilterState | null>(null)
const currentPage = ref(1)

// ===== Data Loading =====
async function loadData() {
  isLoading.value = true
  try {
    const filterParams: Record<string, string | number> = {
      limit: 20,
      page: currentPage.value,
    }
    if (dashboardFilters.value) {
      const f = dashboardFilters.value
      if (f.source) filterParams.source = f.source
      if (f.importance) filterParams.importance = f.importance
      if (f.keywordId) filterParams.keywordId = f.keywordId
      if (f.timeRange) filterParams.timeRange = f.timeRange
      if (f.isReal) filterParams.isReal = f.isReal
      if (f.sortBy) filterParams.sortBy = f.sortBy
      if (f.sortOrder) filterParams.sortOrder = f.sortOrder
    }

    const [keywordsData, hotspotsData, statsData, notifData] = await Promise.all([
      keywordsApi.getAll(),
      hotspotsApi.getAll(filterParams as any),
      hotspotsApi.getStats(),
      notificationsApi.getAll({ limit: 20 }),
    ])
    keywords.value = keywordsData
    hotspots.value = hotspotsData.data
    totalPages.value = hotspotsData.pagination.totalPages
    stats.value = statsData
    notifications.value = notifData.data
    unreadCount.value = notifData.unreadCount

    // Subscribe to keywords
    const activeKeywords = keywordsData.filter(k => k.isActive).map(k => k.text)
    if (activeKeywords.length > 0) {
      subscribeToKeywords(activeKeywords)
    }
  } catch (error) {
    console.error('Failed to load data:', error)
  } finally {
    isLoading.value = false
  }
}

// Reload when filters or page change
watch([dashboardFilters, currentPage], () => {
  loadData()
}, { deep: true })

// ===== Socket =====
const { subscribe } = useSocket({
  onHotspot(hotspotEvent: HotspotEvent) {
    hotspots.value = [hotspotEvent as Hotspot, ...hotspots.value.slice(0, 19)]
    showToast('发现新热点: ' + hotspotEvent.title.slice(0, 30), 'success')
    loadData()
  },
  onNotif(_notification: NotificationEvent) {
    unreadCount.value++
  },
  keywords: () => keywords.value.filter(k => k.isActive).map(k => k.text),
})

// ===== Actions =====
async function handleManualCheck() {
  isChecking.value = true
  try {
    await triggerHotspotCheck()
    showToast('热点检查已触发', 'success')
    setTimeout(loadData, 5000)
  } catch {
    showToast('触发失败', 'error')
  } finally {
    isChecking.value = false
  }
}

async function handleMarkAllRead() {
  try {
    await notificationsApi.markAllAsRead()
    unreadCount.value = 0
    notifications.value = notifications.value.map(n => ({ ...n, isRead: true }))
  } catch (error) {
    console.error('Failed to mark as read:', error)
  }
}

// ===== Init =====
onMounted(() => {
  loadData()
})
</script>

<template>
  <div class="min-h-screen bg-[#0a0a0a] relative overflow-hidden scanline-overlay noise-overlay">
    <!-- Background Effects -->
    <BackgroundBeams class="z-0" />
    <Spotlight class="-top-40 left-0 md:left-60 md:-top-20" />

    <!-- Neon gradient orbs -->
    <div class="fixed top-0 right-0 w-[600px] h-[600px] bg-[#ff2d78]/[0.03] rounded-full blur-3xl pointer-events-none" />
    <div class="fixed bottom-0 left-0 w-[400px] h-[400px] bg-[#00f0ff]/[0.03] rounded-full blur-3xl pointer-events-none" />

    <!-- Toast -->
    <Toast />

    <!-- Header -->
    <AppHeader
      :is-checking="isChecking"
      :unread-count="unreadCount"
      :notifications="notifications"
      @check="handleManualCheck"
      @mark-all-read="handleMarkAllRead"
    />

    <!-- Main Content -->
    <main class="relative z-10 max-w-6xl mx-auto px-6 py-8">
      <!-- Navigation Tabs -->
      <TabNav
        :active-tab="activeTab"
        @update:active-tab="activeTab = $event"
      />

      <!-- Dashboard Tab -->
      <DashboardTab
        v-if="activeTab === 'dashboard'"
        :keywords="keywords"
        :hotspots="hotspots"
        :stats="stats"
        :is-loading="isLoading"
        :total-pages="totalPages"
        @update:filters="dashboardFilters = $event"
        @update:page="currentPage = $event"
      />

      <!-- Keywords Tab -->
      <KeywordsTab
        v-if="activeTab === 'keywords'"
        :keywords="keywords"
        @add-keyword="keywords = [$event, ...keywords]"
        @remove-keyword="keywords = keywords.filter(k => k.id !== $event)"
        @update-keyword="keywords = keywords.map(k => k.id === $event.id ? $event : k)"
      />

      <!-- Search Tab -->
      <SearchTab
        v-if="activeTab === 'search'"
        :keywords="keywords"
      />
    </main>
  </div>
</template>
