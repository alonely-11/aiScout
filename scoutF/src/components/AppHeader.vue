<script setup lang="ts">
import { ref } from 'vue'
import { Flame, RefreshCw, Bell } from 'lucide-vue-next'
import { cn } from '@/lib/utils'
import type { Notification } from '@/services/api'

defineProps<{
  isChecking: boolean
  unreadCount: number
  notifications: Notification[]
}>()

const emit = defineEmits<{
  check: []
  markAllRead: []
}>()

const showNotifications = ref(false)
</script>

<template>
  <header class="sticky top-0 z-40 backdrop-blur-xl bg-[#0a0a0a]/80 border-b border-[#00f0ff]/10">
    <div class="max-w-6xl mx-auto px-6 py-4">
      <div class="flex items-center justify-between">
        <!-- Logo -->
        <div class="flex items-center gap-4">
          <div class="relative">
            <div class="w-10 h-10 cyber-cut bg-gradient-to-br from-[#ff2d78] to-[#b829f0] flex items-center justify-center neon-glow-pink">
              <Flame class="w-5 h-5 text-white" />
            </div>
            <div class="absolute -bottom-1 -right-1 w-3 h-3 bg-[#39ff14] border-2 border-[#0a0a0a] animate-pulse" style="clip-path: polygon(50% 0%, 100% 50%, 50% 100%, 0% 50%);" />
          </div>
          <div>
            <h1
              class="text-lg font-bold text-white tracking-widest glitch-text"
              style="font-family: var(--font-display);"
              data-text="HOTPULSE"
            >HOTPULSE</h1>
            <p class="text-[10px] text-[#00f0ff] tracking-[0.3em] uppercase" style="font-family: var(--font-body);">AI 热点雷达</p>
          </div>
        </div>

        <!-- Actions -->
        <div class="flex items-center gap-3">
          <button
            @click="emit('check')"
            :disabled="isChecking"
            :class="cn(
              'px-4 py-2.5 text-sm font-medium flex items-center gap-2 transition-all cursor-pointer cyber-cut-sm',
              isChecking
                ? 'bg-[#00f0ff]/10 text-[#00f0ff] cursor-wait neon-glow-cyan'
                : 'bg-gradient-to-r from-[#ff2d78] to-[#b829f0] text-white neon-glow-pink hover:brightness-125 active:scale-[0.98]'
            )"
          >
            <RefreshCw :class="cn('w-4 h-4', isChecking && 'animate-spin')" />
            {{ isChecking ? '扫描中...' : '立即扫描' }}
          </button>

          <!-- Notifications -->
          <div class="relative">
            <button
              @click="showNotifications = !showNotifications"
              class="relative p-2.5 cyber-cut-sm bg-white/[0.03] hover:bg-white/[0.06] border border-[#00f0ff]/10 hover:border-[#00f0ff]/30 transition-all cursor-pointer"
            >
              <Bell class="w-5 h-5 text-[#00f0ff]" />
              <span
                v-if="unreadCount > 0"
                class="absolute -top-1 -right-1 w-5 h-5 bg-[#ff2d78] text-[10px] font-bold flex items-center justify-center text-white neon-glow-pink"
                style="clip-path: polygon(50% 0%, 100% 50%, 50% 100%, 0% 50%);"
              >
                {{ unreadCount > 9 ? '9+' : unreadCount }}
              </span>
            </button>

            <Transition name="fade">
              <div
                v-if="showNotifications"
                class="absolute right-0 top-14 w-80 bg-[#111111]/95 backdrop-blur-xl cyber-cut border border-[#00f0ff]/15 shadow-2xl overflow-hidden"
              >
                <div class="flex items-center justify-between p-4 border-b border-[#00f0ff]/10">
                  <h3 class="font-bold text-[#00f0ff] tracking-wider text-sm" style="font-family: var(--font-display);">通知</h3>
                  <button
                    v-if="unreadCount > 0"
                    @click="emit('markAllRead'); showNotifications = false"
                    class="text-xs text-[#ff2d78] hover:text-[#ff2d78]/80 cursor-pointer"
                  >
                    全部已读
                  </button>
                </div>
                <div class="max-h-80 overflow-y-auto">
                  <p v-if="notifications.length === 0" class="text-[#555] text-sm text-center py-8">
                    暂无通知
                  </p>
                  <div v-else class="divide-y divide-[#00f0ff]/5">
                    <div
                      v-for="n in notifications.slice(0, 5)"
                      :key="n.id"
                      :class="cn('p-4 transition-colors', n.isRead ? 'opacity-40' : 'hover:bg-white/[0.03]')"
                    >
                      <p class="text-sm font-medium text-white">{{ n.title }}</p>
                      <p class="text-xs text-[#888] mt-1 line-clamp-2">{{ n.content }}</p>
                    </div>
                  </div>
                </div>
              </div>
            </Transition>
          </div>
        </div>
      </div>
    </div>
  </header>
</template>
